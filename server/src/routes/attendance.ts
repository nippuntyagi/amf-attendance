import { Router, Request, Response } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { Attendance, NewAttendance, AttendanceRecord } from '../types.js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Combine a date ("2025-01-15") and time ("14:45") into a timestamp Postgres accepts ("2025-01-15T14:45:00") */
function toTimestamp(date?: string, time?: string): string | null {
  if (!date || !time) return null;
  return `${date}T${time}:00`;
}

const router = Router();

/** Get attendance records with optional filters */
router.get('/', authenticate, async (req: Request, res: Response) => {
  const { employee_id, start_date, end_date, status } = req.query as any;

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

  if (employee_id) {
    query += ` AND a.employee_id = $${paramIdx}`;
    params.push(employee_id);
    paramIdx++;
  }
  if (start_date) {
    query += ` AND a.work_date >= $${paramIdx}`;
    params.push(start_date);
    paramIdx++;
  }
  if (end_date) {
    query += ` AND a.work_date <= $${paramIdx}`;
    params.push(end_date);
    paramIdx++;
  }
  if (status) {
    query += ` AND a.status = $${paramIdx}`;
    params.push(status);
    paramIdx++;
  }

  query += ' ORDER BY a.work_date DESC, a.employee_id';

  const rows = await db.query(query, params);
  res.json({ attendance: rows });
});

/** Get today's attendance */
router.get('/today', authenticate, async (_req: Request, res: Response) => {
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
  res.json({ attendance: rows, date: today });
});

/** Punch in / record attendance */
router.post('/punch', authenticate, async (req: Request<{}, {}, NewAttendance>, res: Response) => {
  const { employee_id, punch_in, punch_out, work_date, source = 'manual' } = req.body;

  if (!employee_id || !work_date) {
    return res.status(400).json({ message: 'employee_id and work_date are required' });
  }

  const existing = await db.queryOne(
    'SELECT id FROM attendance WHERE employee_id = $1 AND work_date = $2',
    [employee_id, work_date]
  );

  if (existing) {
    return res.status(409).json({ message: 'Attendance already recorded for this date' });
  }

  // Compute late/early minutes relative to a 09:00 start and 18:00 end
  let late_minutes = 0;
  let early_minutes = 0;
  let status = 'present';

  if (punch_in) {
    const inHour = new Date(`1970-01-01T${punch_in}`).getHours();
    const inMin = new Date(`1970-01-01T${punch_in}`).getMinutes();
    const inTotal = inHour * 60 + inMin;
    const startTotal = 9 * 60; // 09:00
    if (inTotal > startTotal) {
      late_minutes = inTotal - startTotal;
      status = 'late';
    }
  }

  if (punch_out) {
    const outHour = new Date(`1970-01-01T${punch_out}`).getHours();
    const outMin = new Date(`1970-01-01T${punch_out}`).getMinutes();
    const outTotal = outHour * 60 + outMin;
    const endTotal = 18 * 60; // 18:00
    if (outTotal < endTotal) {
      early_minutes = endTotal - outTotal;
      if (status === 'present') status = 'early_out';
    }
  }

  try {
    const result = await db.run(
      `INSERT INTO attendance
       (employee_id, punch_in, punch_out, work_date, source, late_minutes, early_minutes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [employee_id, toTimestamp(work_date, punch_in), toTimestamp(work_date, punch_out), work_date, source, late_minutes, early_minutes, status]
    );

    const id = result.lastInsertRowid as number;
    const record = (await db.queryOne('SELECT * FROM attendance WHERE id = $1', [id])) as Attendance;
    res.status(201).json({ message: 'Attendance recorded', attendance: record });
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to record attendance', error: err.message });
  }
});

/** Punch out for today */
router.post('/punch-out', authenticate, async (req: Request<{}, {}, { employee_id: number; punch_out?: string }>, res: Response) => {
  const { employee_id, punch_out } = req.body;
  if (!employee_id) {
    return res.status(400).json({ message: 'employee_id is required' });
  }

  const today = new Date().toISOString().split('T')[0];
  const row = (await db.queryOne(
    'SELECT * FROM attendance WHERE employee_id = $1 AND work_date = $2',
    [employee_id, today]
  )) as Attendance | undefined;

  if (!row) {
    return res.status(404).json({ message: 'No punch-in record found for today' });
  }

  let early_minutes = 0;
  let newStatus = row.status;
  if (punch_out) {
    const outHour = new Date(`1970-01-01T${punch_out}`).getHours();
    const outMin = new Date(`1970-01-01T${punch_out}`).getMinutes();
    const outTotal = outHour * 60 + outMin;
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
  res.json({ message: 'Punched out', attendance: updated });
});

/** Import attendance from CSV */
router.post('/import-csv', authenticate, async (req: Request, res: Response) => {
  // Expects file at req.file (multer) — handled by caller; here we accept a body with file_path
  const { file_path } = req.body as { file_path?: string };
  if (!file_path) {
    return res.status(400).json({ message: 'file_path is required' });
  }

  const fullPath = path.join(__dirname, '..', '..', 'uploads', path.basename(file_path));
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ message: 'CSV file not found' });
  }

  const content = fs.readFileSync(fullPath, 'utf-8');
  const lines = content.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) {
    return res.status(400).json({ message: 'CSV must have a header and at least one row' });
  }

  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const results: { inserted: number; skipped: number; errors: string[] } = {
    inserted: 0,
    skipped: 0,
    errors: [],
  };

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    const row: Record<string, string> = {};
    header.forEach((h, idx) => {
      row[h] = cols[idx] || '';
    });

    const employee_code = row['employee_code'] || row['emp_code'];
    const work_date = row['work_date'] || row['date'];
    const punch_in = row['punch_in'] || row['in'] || null || undefined;
    const punch_out = row['punch_out'] || row['out'] || null || undefined;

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

  res.json({ message: 'CSV import complete', ...results });
});

export default router;
