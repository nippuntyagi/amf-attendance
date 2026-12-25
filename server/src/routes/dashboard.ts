import { Router, Request, Response } from 'express';
import db from '../db';
import { authenticate } from '../middleware/auth';
import { DashboardStats } from '../types';

const router = Router();

/** Dashboard overview stats */
router.get('/stats', authenticate, async (_req: Request, res: Response) => {
  const today = new Date().toISOString().split('T')[0];

  const total_employees =
    (await db.queryOne(
      'SELECT COUNT(*) AS c FROM employees WHERE is_active = 1'
    ) as { c: string }).c;

  const present_today =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE work_date = $1 AND status = 'present'",
      [today]
    ) as { c: string }).c;

  const absent_today =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE work_date = $1 AND status = 'absent'",
      [today]
    ) as { c: string }).c;

  const late_today =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE work_date = $1 AND status = 'late'",
      [today]
    ) as { c: string }).c;

  const early_out_today =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE work_date = $1 AND status = 'early_out'",
      [today]
    ) as { c: string }).c;

  const pending_leaves =
    (await db.queryOne("SELECT COUNT(*) AS c FROM leaves WHERE status = 'pending'"
    ) as { c: string }).c;

  const total_salary_paid =
    (await db.queryOne(
      'SELECT COALESCE(SUM(total_salary), 0) AS total FROM salary WHERE paid = 1'
    ) as { total: string | number }).total;

  const stats: DashboardStats = {
    total_employees: Number(total_employees),
    present_today: Number(present_today),
    absent_today: Number(absent_today),
    late_today: Number(late_today),
    early_out_today: Number(early_out_today),
    pending_leaves: Number(pending_leaves),
    total_salary_paid: Number(total_salary_paid),
  };

  res.json({ stats });
});

/** Recent attendance for dashboard */
router.get('/recent-attendance', authenticate, async (_req: Request, res: Response) => {
  const rows = await db.query(
    `SELECT a.id, e.employee_code, e.full_name, a.punch_in, a.punch_out,
            a.work_date, a.status, a.late_minutes, a.early_minutes
     FROM attendance a
     JOIN employees e ON a.employee_id = e.id
     ORDER BY a.work_date DESC, a.id DESC
     LIMIT 10`
  );
  res.json({ recent_attendance: rows });
});

/** Pending leaves for dashboard */
router.get('/pending-leaves', authenticate, async (_req: Request, res: Response) => {
  const rows = await db.query(
    `SELECT l.id, e.full_name, e.employee_code, lt.name as leave_type,
            l.start_date, l.end_date, l.days, l.reason, l.applied_on
     FROM leaves l
     JOIN employees e ON l.employee_id = e.id
     JOIN leave_types lt ON l.leave_type_id = lt.id
     WHERE l.status = 'pending'
     ORDER BY l.applied_on ASC`
  );
  res.json({ pending_leaves: rows });
});

export default router;
