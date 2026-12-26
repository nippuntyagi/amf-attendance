import { Router, Request, Response } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { Leave, NewLeave, LeaveType, NewLeaveType } from '../types.js';

const router = Router();

/** ---------- Leave Types ---------- */

/** List leave types */
router.get('/types', authenticate, async (_req: Request, res: Response) => {
  const rows = await db.query('SELECT * FROM leave_types ORDER BY name');
  res.json({ leave_types: rows });
});

/** Create leave type (employer only) */
router.post('/types', authenticate, async (req: Request<{}, {}, NewLeaveType>, res: Response) => {
  const { name, description, days_allowed = 0, is_paid = true } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'name is required' });
  }
  try {
    const result = await db.run(
      'INSERT INTO leave_types (name, description, days_allowed, is_paid) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, description || null, days_allowed, is_paid ? 1 : 0]
    );
    const id = result.lastInsertRowid as number;
    const leaveType = (await db.queryOne(
      'SELECT * FROM leave_types WHERE id = $1',
      [id]
    )) as LeaveType;
    res.status(201).json({ message: 'Leave type created', leave_type: leaveType });
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to create leave type', error: err.message });
  }
});

/** ---------- Leaves ---------- */

/** List leaves (filters: employee_id, status) */
router.get('/', authenticate, async (req: Request, res: Response) => {
  const { employee_id, status } = req.query as any;

  let query = `
    SELECT l.*, lt.name as leave_type_name, e.full_name as employee_name
    FROM leaves l
    JOIN leave_types lt ON l.leave_type_id = lt.id
    JOIN employees e ON l.employee_id = e.id
    WHERE 1=1
  `;
  const params: any[] = [];
  let paramIdx = 1;

  if (employee_id) {
    query += ` AND l.employee_id = $${paramIdx}`;
    params.push(employee_id);
    paramIdx++;
  }
  if (status) {
    query += ` AND l.status = $${paramIdx}`;
    params.push(status);
    paramIdx++;
  }

  query += ' ORDER BY l.applied_on DESC';

  const rows = await db.query(query, params);
  res.json({ leaves: rows });
});

/** Apply for a leave (employee) */
router.post('/', authenticate, async (req: Request<{}, {}, NewLeave>, res: Response) => {
  const { employee_id, leave_type_id, start_date, end_date, days, reason } = req.body;

  if (!employee_id || !leave_type_id || !start_date || !end_date || !days) {
    return res.status(400).json({ message: 'employee_id, leave_type_id, start_date, end_date and days are required' });
  }

  try {
    const result = await db.run(
      `INSERT INTO leaves
       (employee_id, leave_type_id, start_date, end_date, days, reason, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING id`,
      [employee_id, leave_type_id, start_date, end_date, days, reason || null]
    );

    const id = result.lastInsertRowid as number;
    const leave = (await db.queryOne('SELECT * FROM leaves WHERE id = $1', [id])) as Leave;
    res.status(201).json({ message: 'Leave applied', leave });
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to apply leave', error: err.message });
  }
});

/** Approve or reject a leave (employer only) */
router.patch(
  '/:id/review',
  authenticate,
  async (
    req: Request<{ id: string }, {}, { status: string; review_comment?: string; reviewed_by: number }>,
    res: Response
  ) => {
    const id = Number(req.params.id);
    const { status, review_comment, reviewed_by } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: "status must be 'approved' or 'rejected'" });
    }

    const existing = (await db.queryOne('SELECT * FROM leaves WHERE id = $1', [id])) as
      | Leave
      | undefined;
    if (!existing) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    await db.run(
      `UPDATE leaves SET status = $1, review_comment = $2, reviewed_by = $3, reviewed_at = CURRENT_TIMESTAMP WHERE id = $4`,
      [status, review_comment || null, reviewed_by, id]
    );

    const updated = (await db.queryOne('SELECT * FROM leaves WHERE id = $1', [id])) as Leave;
    res.json({ message: `Leave ${status}`, leave: updated });
  }
);

export default router;
