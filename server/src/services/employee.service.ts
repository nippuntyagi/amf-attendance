/**
 * Employee service — business logic for employees.
 */

import { db, isUniqueViolation } from '../adaptors/db.js';

export interface Employee {
  id: number;
  user_id?: number;
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface NewEmployee {
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  is_active?: boolean;
}

export interface EmployeeFilters {
  search?: string;
  is_active?: boolean;
}

export const employeeService = {
  async list(filters: EmployeeFilters = {}) {
    let query = `
      SELECT e.*, u.email as user_email, u.role as user_role
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIdx = 1;

    if (filters.search) {
      query += ` AND (e.full_name ILIKE $${paramIdx} OR e.employee_code ILIKE $${paramIdx + 1} OR e.email ILIKE $${paramIdx + 2})`;
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
      paramIdx += 3;
    }
    if (filters.is_active !== undefined) {
      query += ` AND e.is_active = $${paramIdx}`;
      params.push(filters.is_active ? 1 : 0);
      paramIdx++;
    }

    query += ' ORDER BY e.created_at DESC';
    const rows = await db.query(query, params);
    return rows;
  },

  async getById(id: number) {
    const row = (await db.queryOne(
      `SELECT e.*, u.email as user_email, u.role as user_role
       FROM employees e
       LEFT JOIN users u ON e.user_id = u.id
       WHERE e.id = $1`,
      [id]
    )) as Employee | undefined;
    return row;
  },

  async create(input: NewEmployee) {
    const { employee_code, full_name, email, phone, department, designation, date_of_joining, is_active = true } = input;

    if (!employee_code || !full_name || !email) {
      throw new Error('employee_code, full_name and email are required');
    }

    try {
      const result = await db.run(
        `INSERT INTO employees
         (employee_code, full_name, email, phone, department, designation, date_of_joining, is_active, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP) RETURNING id`,
        [employee_code, full_name, email, phone || null, department || null, designation || null, date_of_joining || null, is_active ? 1 : 0]
      );

      const newId = result.lastInsertRowid as number;
      const employee = (await db.queryOne('SELECT * FROM employees WHERE id = $1', [newId])) as Employee;
      return employee;
    } catch (err: any) {
      if (isUniqueViolation(err)) {
        throw new Error('Employee code or email already exists');
      }
      throw err;
    }
  },

  async update(id: number, fields: Partial<NewEmployee>) {
    const allowed: Array<keyof NewEmployee> = [
      'employee_code', 'full_name', 'email', 'phone', 'department', 'designation', 'date_of_joining', 'is_active',
    ];

    const setClauses: string[] = [];
    const values: any[] = [];
    let paramIdx = 1;

    for (const field of allowed) {
      if (fields[field] !== undefined) {
        setClauses.push(`${field} = $${paramIdx}`);
        values.push(field === 'is_active' ? (fields[field] ? 1 : 0) : fields[field]);
        paramIdx++;
      }
    }

    if (setClauses.length === 0) {
      throw new Error('No fields to update');
    }

    setClauses.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const result = await db.run(
      `UPDATE employees SET ${setClauses.join(', ')} WHERE id = $${paramIdx}`,
      values
    );

    if (result.changes === 0) {
      throw new Error('Employee not found');
    }

    return this.getById(id);
  },

  async remove(id: number) {
    const result = await db.run('DELETE FROM employees WHERE id = $1', [id]);
    if (result.changes === 0) {
      throw new Error('Employee not found');
    }
    return { message: 'Employee removed' };
  },
};
