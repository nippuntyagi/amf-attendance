import { Router, Request, Response } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { Salary, NewSalary } from '../types.js';

const router = Router();

/** List salary records (filters: employee_id, month) */
router.get('/', authenticate, async (req: Request, res: Response) => {
  const { employee_id, month } = req.query as any;

  let query = `
    SELECT s.*, e.full_name, e.employee_code
    FROM salary s
    JOIN employees e ON s.employee_id = e.id
    WHERE 1=1
  `;
  const params: any[] = [];
  let paramIdx = 1;

  if (employee_id) {
    query += ` AND s.employee_id = $${paramIdx}`;
    params.push(employee_id);
    paramIdx++;
  }
  if (month) {
    query += ` AND s.month = $${paramIdx}`;
    params.push(month);
    paramIdx++;
  }

  query += ' ORDER BY s.month DESC, e.full_name';

  const rows = await db.query(query, params);
  res.json({ salary: rows });
});

/** Create or update monthly salary (employer only) */
router.post('/', authenticate, async (req: Request<{}, {}, NewSalary>, res: Response) => {
  const { employee_id, month, base_salary, bonus = 0, deductions = 0, total_salary, paid = false } = req.body;

  if (!employee_id || !month || base_salary === undefined || total_salary === undefined) {
    return res.status(400).json({ message: 'employee_id, month, base_salary and total_salary are required' });
  }

  try {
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
      return res.json({ message: 'Salary updated', salary: row });
    }

    const result = await db.run(
      `INSERT INTO salary (employee_id, month, base_salary, bonus, deductions, total_salary, paid)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [employee_id, month, base_salary, bonus, deductions, total_salary, paid ? 1 : 0]
    );

    const id = result.lastInsertRowid as number;
    const row = (await db.queryOne('SELECT * FROM salary WHERE id = $1', [id])) as Salary;
    res.status(201).json({ message: 'Salary created', salary: row });
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to save salary', error: err.message });
  }
});

/** Mark salary as paid (employer only) */
router.patch('/:id/pay', authenticate, async (req: Request<{ id: string }>, res: Response) => {
  const id = Number(req.params.id);
  const result = await db.run(
    'UPDATE salary SET paid = 1, paid_on = CURRENT_TIMESTAMP WHERE id = $1',
    [id]
  );
  if (result.changes === 0) {
    return res.status(404).json({ message: 'Salary record not found' });
  }
  res.json({ message: 'Salary marked as paid' });
});

export default router;
