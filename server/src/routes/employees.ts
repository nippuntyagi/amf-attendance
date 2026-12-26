import { Router, Request, Response } from 'express';
import db, { isUniqueViolation } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { Employee, NewEmployee } from '../types.js';

const router = Router();

/** List all employees (employer only) */
router.get('/', authenticate, async (_req: Request, res: Response) => {
  const rows = await db.query(
    `SELECT e.*, u.email as user_email, u.role as user_role
     FROM employees e
     LEFT JOIN users u ON e.user_id = u.id
     ORDER BY e.created_at DESC`
  );
  res.json({ employees: rows });
});

/** Get a single employee */
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const row = (await db.queryOne(
    `SELECT e.*, u.email as user_email, u.role as user_role
     FROM employees e
     LEFT JOIN users u ON e.user_id = u.id
     WHERE e.id = $1`,
    [id]
  )) as Employee | undefined;
  if (!row) {
    return res.status(404).json({ message: 'Employee not found' });
  }
  res.json({ employee: row });
});

/** Create employee (employer only) */
router.post('/', authenticate, async (req: Request<{}, {}, NewEmployee>, res: Response) => {
  const {
    employee_code,
    full_name,
    email,
    phone,
    department,
    designation,
    date_of_joining,
    is_active = true,
  } = req.body;

  if (!employee_code || !full_name || !email) {
    return res.status(400).json({ message: 'employee_code, full_name and email are required' });
  }

  try {
    const result = await db.run(
      `INSERT INTO employees
       (employee_code, full_name, email, phone, department, designation, date_of_joining, is_active, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP) RETURNING id`,
      [
        employee_code,
        full_name,
        email,
        phone || null,
        department || null,
        designation || null,
        date_of_joining || null,
        is_active ? 1 : 0,
      ]
    );

    const id = result.lastInsertRowid as number;
    const employee = (await db.queryOne('SELECT * FROM employees WHERE id = $1', [id])) as Employee;
    res.status(201).json({ message: 'Employee created', employee });
  } catch (err: any) {
    if (isUniqueViolation(err)) {
      return res.status(409).json({ message: 'Employee code or email already exists' });
    }
    res.status(500).json({ message: 'Failed to create employee', error: err.message });
  }
});

/** Update employee (employer only) */
router.put('/:id', authenticate, async (req: Request<{ id: string }, {}, Partial<NewEmployee>>, res: Response) => {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed: Array<keyof NewEmployee> = [
    'employee_code',
    'full_name',
    'email',
    'phone',
    'department',
    'designation',
    'date_of_joining',
    'is_active',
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
    return res.status(400).json({ message: 'No fields to update' });
  }

  setClauses.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  try {
    const result = await db.run(
      `UPDATE employees SET ${setClauses.join(', ')} WHERE id = $${paramIdx}`,
      values
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const employee = (await db.queryOne('SELECT * FROM employees WHERE id = $1', [id])) as Employee;
    res.json({ message: 'Employee updated', employee });
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to update employee', error: err.message });
  }
});

/** Remove employee (employer only) */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM employees WHERE id = $1', [id]);
  if (result.changes === 0) {
    return res.status(404).json({ message: 'Employee not found' });
  }
  res.json({ message: 'Employee removed' });
});

export default router;
