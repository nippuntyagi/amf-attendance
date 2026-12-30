/**
 * Attendance service — business logic for attendance records and punches.
 */

import { db } from '../adaptors/db.js';

export interface Attendance {
  id: number;
  employee_id: number;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  source?: string;
  late_minutes?: number;
  early_minutes?: number;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NewAttendance {
  employee_id: number;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  source?: string;
}

export interface AttendanceFilters {
  employee_id?: string;
  start_date?: string;
  end_date?: string;
  status?: string;
}

function toTimestamp(date?: string, time?: string): string | null {
  if (!date || !time) return null;
  return `${date}T${time}:00`;
}

export const attendanceService = {
  async list(filters: AttendanceFilters = {}) {
    let query = `
      SELECT a.id, a.employee_id, e.employee_code, e.full_name,
             a.punch_in, a.punch_out, a.work_date, a.source,
             a.late_minutes, a.early_minutes, a.status
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIdx = 1;

    if (filters.employee_id) {
      query += ` AND a.employee_id = $${paramIdx}`;
      params.push(filters.employee_id);
      paramIdx++;
    }
    if (filters.start_date) {
      query += ` AND a.work_date >= $${paramIdx}`;
      params.push(filters.start_date);
      paramIdx++;
    }
    if (filters.end_date) {
      query += ` AND a.work_date <= $${paramIdx}`;
      params.push(filters.end_date);
      paramIdx++;
    }
    if (filters.status) {
      query += ` AND a.status = $${paramIdx}`;
      params.push(filters.status);
      paramIdx++;
    }

    query += ' ORDER BY a.work_date DESC, a.employee_id';
    const rows = await db.query(query, params);
    return rows;
  },

  async getToday() {
    const today = new Date().toISOString().split('T')[0];
    const rows = await db.query(
      `SELECT a.id, a.employee_id, e.employee_code, e.full_name,
              a.punch_in, a.punch_out, a.work_date, a.source,
              a.late_minutes, a.early_minutes, a.status
       FROM attendance a
       JOIN employees e ON a.employee_id = e.id
       WHERE a.work_date = $1
       ORDER BY e.full_name`,
      [today]
    );
    return { attendance: rows, date: today };
  },

  async punch(input: NewAttendance) {
    const { employee_id, punch_in, punch_out, work_date, source = 'manual' } = input;

    if (!employee_id || !work_date) {
      throw new Error('employee_id and work_date are required');
    }

    const existing = await db.queryOne(
      'SELECT id FROM attendance WHERE employee_id = $1 AND work_date = $2',
      [employee_id, work_date]
    );

    if (existing) {
      throw new Error('Attendance already recorded for this date');
    }

    let late_minutes = 0;
    let early_minutes = 0;
    let status = 'present';

    if (punch_in) {
      const inTotal = new Date(`1970-01-01T${punch_in}`).getHours() * 60 + new Date(`1970-01-01T${punch_in}`).getMinutes();
      const startTotal = 9 * 60;
      if (inTotal > startTotal) {
        late_minutes = inTotal - startTotal;
        status = 'late';
      }
    }

    if (punch_out) {
      const outTotal = new Date(`1970-01-01T${punch_out}`).getHours() * 60 + new Date(`1970-01-01T${punch_out}`).getMinutes();
      const endTotal = 18 * 60;
      if (outTotal < endTotal) {
        early_minutes = endTotal - outTotal;
        if (status === 'present') status = 'early_out';
      }
    }

    const result = await db.run(
      `INSERT INTO attendance
       (employee_id, punch_in, punch_out, work_date, source, late_minutes, early_minutes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [employee_id, toTimestamp(work_date, punch_in), toTimestamp(work_date, punch_out), work_date, source, late_minutes, early_minutes, status]
    );

    const id = result.lastInsertRowid as number;
    const record = (await db.queryOne('SELECT * FROM attendance WHERE id = $1', [id])) as Attendance;
    return record;
  },

  async punchOut(employee_id: number, punch_out?: string) {
    if (!employee_id) {
      throw new Error('employee_id is required');
    }

    const today = new Date().toISOString().split('T')[0];
    const row = (await db.queryOne(
      'SELECT * FROM attendance WHERE employee_id = $1 AND work_date = $2',
      [employee_id, today]
    )) as Attendance | undefined;

    if (!row) {
      throw new Error('No punch-in record found for today');
    }

    let early_minutes = 0;
    let newStatus = row.status;
    if (punch_out) {
      const outTotal = new Date(`1970-01-01T${punch_out}`).getHours() * 60 + new Date(`1970-01-01T${punch_out}`).getMinutes();
      const endTotal = 18 * 60;
      if (outTotal < endTotal) {
        early_minutes = endTotal - outTotal;
        newStatus = newStatus === 'late' ? 'late' : 'early_out';
      }
    }

    await db.run(
      `UPDATE attendance SET punch_out = $1, early_minutes = $2, status = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4`,
      [toTimestamp(today, punch_out), early_minutes, newStatus, row.id]
    );

    const updated = (await db.queryOne('SELECT * FROM attendance WHERE id = $1', [row.id])) as Attendance;
    return updated;
  },

  async importCsv(filePath: string) {
    const fs = await import('fs');
    const path = await import('path');

    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
      throw new Error('CSV file not found');
    }

    const content = fs.readFileSync(fullPath, 'utf-8');
    const lines = content.split(/\r?\n/).filter((line) => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV must have a header and at least one row');
    }

    const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const results = { inserted: 0, skipped: 0, errors: [] as string[] };

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim());
      const row: Record<string, string> = {};
      header.forEach((h, idx) => {
        row[h] = cols[idx] || '';
      });

      const employee_code = row['employee_code'] || row['emp_code'];
      const work_date = row['work_date'] || row['date'];
      const punch_in = row['punch_in'] || row['in'] || null;
      const punch_out = row['punch_out'] || row['out'] || null;

      if (!employee_code || !work_date) {
        results.skipped++;
        results.errors.push(`Row ${i + 1}: missing employee_code or work_date`);
        continue;
      }

      const emp = (await db.queryOne(
        'SELECT id FROM employees WHERE employee_code = $1',
        [employee_code]
      )) as { id: number } | undefined;
      if (!emp) {
        results.skipped++;
        results.errors.push(`Row ${i + 1}: employee ${employee_code} not found`);
        continue;
      }

      try {
        await db.run(
          `INSERT INTO attendance
           (employee_id, punch_in, punch_out, work_date, source, late_minutes, early_minutes, status)
           VALUES ($1, $2, $3, $4, 'csv', 0, 0, 'present') RETURNING id`,
          [emp.id, toTimestamp(work_date, punch_in), toTimestamp(work_date, punch_out), work_date]
        );
        results.inserted++;
      } catch (err: any) {
        results.skipped++;
        results.errors.push(`Row ${i + 1}: ${err.message}`);
      }
    }

    return { message: 'CSV import complete', ...results };
  },
};
