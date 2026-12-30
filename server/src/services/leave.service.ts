/**
 * Leave service — business logic for leave types and applications.
 */

import { db } from '../adaptors/db.js';

export interface LeaveType {
  id: number;
  name: string;
  description?: string;
  days_allowed: number;
  is_paid: boolean;
  created_at?: string;
}

export interface NewLeaveType {
  name: string;
  description?: string;
  days_allowed?: number;
  is_paid?: boolean;
}

export interface Leave {
  id: number;
  employee_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  days: number;
  reason?: string;
  status: string;
  applied_on?: string;
  reviewed_by?: number;
  reviewed_at?: string;
  review_comment?: string;
  leave_type_name?: string;
  employee_name?: string;
}

export interface NewLeave {
  employee_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  days: number;
  reason?: string;
}

export const leaveService = {
  // Leave types
  async listTypes() {
    const rows = await db.query('SELECT * FROM leave_types ORDER BY name');
    return rows;
  },

  async createType(input: NewLeaveType) {
    const { name, description, days_allowed = 0, is_paid = true } = input;
    if (!name) {
      throw new Error('name is required');
    }

    const result = await db.run(
      'INSERT INTO leave_types (name, description, days_allowed, is_paid) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, description || null, days_allowed, is_paid ? 1 : 0]
    );
    const id = result.lastInsertRowid as number;
    const leaveType = (await db.queryOne('SELECT * FROM leave_types WHERE id = $1', [id])) as LeaveType;
    return leaveType;
  },

  // Leaves
  async list(filters: { employee_id?: string; status?: string } = {}) {
    let query = `
      SELECT l.*, lt.name as leave_type_name, e.full_name as employee_name
      FROM leaves l
      JOIN leave_types lt ON l.leave_type_id = lt.id
      JOIN employees e ON l.employee_id = e.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIdx = 1;

    if (filters.employee_id) {
      query += ` AND l.employee_id = $${paramIdx}`;
      params.push(filters.employee_id);
      paramIdx++;
    }
    if (filters.status) {
      query += ` AND l.status = $${paramIdx}`;
      params.push(filters.status);
      paramIdx++;
    }

    query += ' ORDER BY l.applied_on DESC';
    const rows = await db.query(query, params);
    return rows;
  },

  async apply(input: NewLeave) {
    const { employee_id, leave_type_id, start_date, end_date, days, reason } = input;

    if (!employee_id || !leave_type_id || !start_date || !end_date || !days) {
      throw new Error('employee_id, leave_type_id, start_date, end_date and days are required');
    }

    const result = await db.run(
      `INSERT INTO leaves
       (employee_id, leave_type_id, start_date, end_date, days, reason, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING id`,
      [employee_id, leave_type_id, start_date, end_date, days, reason || null]
    );

    const id = result.lastInsertRowid as number;
    const leave = (await db.queryOne('SELECT * FROM leaves WHERE id = $1', [id])) as Leave;
    return leave;
  },

  async review(id: number, status: 'approved' | 'rejected', reviewed_by: number, review_comment?: string) {
    if (!['approved', 'rejected'].includes(status)) {
      throw new Error("status must be 'approved' or 'rejected'");
    }

    const existing = (await db.queryOne('SELECT * FROM leaves WHERE id = $1', [id])) as Leave | undefined;
    if (!existing) {
      throw new Error('Leave not found');
    }

    await db.run(
      `UPDATE leaves SET status = $1, review_comment = $2, reviewed_by = $3, reviewed_at = CURRENT_TIMESTAMP WHERE id = $4`,
      [status, review_comment || null, reviewed_by, id]
    );

    const updated = (await db.queryOne('SELECT * FROM leaves WHERE id = $1', [id])) as Leave;
    return updated;
  },
};
