/**
 * Salary service — business logic for salary records.
 */

import { db } from '../adaptors/db.js';

export interface Salary {
  id: number;
  employee_id: number;
  month: string;
  base_salary: number;
  bonus: number;
  deductions: number;
  total_salary: number;
  paid: boolean;
  paid_on?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NewSalary {
  employee_id: number;
  month: string;
  base_salary: number;
  bonus?: number;
  deductions?: number;
  total_salary: number;
  paid?: boolean;
}

export const salaryService = {
  async list(filters: { employee_id?: string; month?: string } = {}) {
    let query = `
      SELECT s.*, e.full_name, e.employee_code
      FROM salary s
      JOIN employees e ON s.employee_id = e.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIdx = 1;

    if (filters.employee_id) {
      query += ` AND s.employee_id = $${paramIdx}`;
      params.push(filters.employee_id);
      paramIdx++;
    }
    if (filters.month) {
      query += ` AND s.month = $${paramIdx}`;
      params.push(filters.month);
      paramIdx++;
    }

    query += ' ORDER BY s.month DESC, e.full_name';
    const rows = await db.query(query, params);
    return rows;
  },

  async upsert(input: NewSalary) {
    const { employee_id, month, base_salary, bonus = 0, deductions = 0, total_salary, paid = false } = input;

    if (!employee_id || !month || base_salary === undefined || total_salary === undefined) {
      throw new Error('employee_id, month, base_salary and total_salary are required');
    }

    const existing = await db.queryOne(
      'SELECT id FROM salary WHERE employee_id = $1 AND month = $2',
      [employee_id, month]
    );

    if (existing) {
      await db.run(
        `UPDATE salary SET base_salary = $1, bonus = $2, deductions = $3, total_salary = $4, paid = $5, updated_at = CURRENT_TIMESTAMP
         WHERE employee_id = $6 AND month = $7`,
        [base_salary, bonus, deductions, total_salary, paid ? 1 : 0, employee_id, month]
      );
      const row = (await db.queryOne(
        'SELECT * FROM salary WHERE employee_id = $1 AND month = $2',
        [employee_id, month]
      )) as Salary;
      return row;
    }

    const result = await db.run(
      `INSERT INTO salary (employee_id, month, base_salary, bonus, deductions, total_salary, paid)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [employee_id, month, base_salary, bonus, deductions, total_salary, paid ? 1 : 0]
    );

    const id = result.lastInsertRowid as number;
    const row = (await db.queryOne('SELECT * FROM salary WHERE id = $1', [id])) as Salary;
    return row;
  },

  async markPaid(id: number) {
    const result = await db.run(
      'UPDATE salary SET paid = 1, paid_on = CURRENT_TIMESTAMP WHERE id = $1',
      [id]
    );
    if (result.changes === 0) {
      throw new Error('Salary record not found');
    }
    return { message: 'Salary marked as paid' };
  },
};
