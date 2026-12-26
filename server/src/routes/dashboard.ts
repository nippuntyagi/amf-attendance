import { Router, Request, Response } from 'express';
import db from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { DashboardStats } from '../types.js';

const router = Router();

/** Dashboard overview stats — role-aware */
router.get('/stats', authenticate, async (req: AuthRequest, res: Response) => {
  const today = new Date().toISOString().split('T')[0];
  const user = req.user!;
  const isEmployer = user.role === 'employer';
  const employee_id = user.employee_id;

  if (isEmployer) {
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

    return res.json({ stats });
  }

  // Employee: personal stats for this month
  const monthStart = today.slice(0, 7) + '-01';
  const total_punches =
    (await db.queryOne(
      'SELECT COUNT(*) AS c FROM attendance WHERE employee_id = $1 AND work_date >= $2',
      [employee_id, monthStart]
    ) as { c: string }).c;

  const present_count =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE employee_id = $1 AND work_date >= $2 AND status = 'present'",
      [employee_id, monthStart]
    ) as { c: string }).c;

  const late_count =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE employee_id = $1 AND work_date >= $2 AND status = 'late'",
      [employee_id, monthStart]
    ) as { c: string }).c;

  const absent_count =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE employee_id = $1 AND work_date >= $2 AND status = 'absent'",
      [employee_id, monthStart]
    ) as { c: string }).c;

  const early_out_count =
    (await db.queryOne(
      "SELECT COUNT(*) AS c FROM attendance WHERE employee_id = $1 AND work_date >= $2 AND status = 'early_out'",
      [employee_id, monthStart]
    ) as { c: string }).c;

  const total_late_minutes =
    (await db.queryOne(
      'SELECT COALESCE(SUM(late_minutes), 0) AS total FROM attendance WHERE employee_id = $1 AND work_date >= $2',
      [employee_id, monthStart]
    ) as { total: string | number }).total;

  const total_early_minutes =
    (await db.queryOne(
      'SELECT COALESCE(SUM(early_minutes), 0) AS total FROM attendance WHERE employee_id = $1 AND work_date >= $2',
      [employee_id, monthStart]
    ) as { total: string | number }).total;

  const stats: DashboardStats = {
    total_employees: Number(total_punches),
    present_today: Number(present_count),
    absent_today: Number(absent_count),
    late_today: Number(late_count),
    early_out_today: Number(early_out_count),
    pending_leaves: 0,
    total_salary_paid: 0,
  };

  res.json({ stats, personal: { total_late_minutes: Number(total_late_minutes), total_early_minutes: Number(total_early_minutes) } });
});

/** Recent attendance for dashboard — role-aware */
router.get('/recent-attendance', authenticate, async (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const isEmployer = user.role === 'employer';

  if (isEmployer) {
    const rows = await db.query(
      `SELECT a.id, e.employee_code, e.full_name, a.punch_in, a.punch_out,
              a.work_date, a.status, a.late_minutes, a.early_minutes
       FROM attendance a
       JOIN employees e ON a.employee_id = e.id
       ORDER BY a.work_date DESC, a.id DESC
       LIMIT 10`
    );
    return res.json({ recent_attendance: rows });
  }

  const rows = await db.query(
    `SELECT a.id, e.employee_code, e.full_name, a.punch_in, a.punch_out,
            a.work_date, a.status, a.late_minutes, a.early_minutes
     FROM attendance a
     JOIN employees e ON a.employee_id = e.id
     WHERE a.employee_id = $1
     ORDER BY a.work_date DESC, a.id DESC
     LIMIT 10`,
    [user.employee_id]
  );
  res.json({ recent_attendance: rows });
});

/** Pending leaves for dashboard — role-aware */
router.get('/pending-leaves', authenticate, async (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const isEmployer = user.role === 'employer';

  if (isEmployer) {
    const rows = await db.query(
      `SELECT l.id, e.full_name, e.employee_code, lt.name as leave_type,
              l.start_date, l.end_date, l.days, l.reason, l.applied_on
       FROM leaves l
       JOIN employees e ON l.employee_id = e.id
       JOIN leave_types lt ON l.leave_type_id = lt.id
       WHERE l.status = 'pending'
       ORDER BY l.applied_on ASC`
    );
    return res.json({ pending_leaves: rows });
  }

  const rows = await db.query(
    `SELECT l.id, e.full_name, e.employee_code, lt.name as leave_type,
            l.start_date, l.end_date, l.days, l.reason, l.applied_on, l.status
     FROM leaves l
     JOIN employees e ON l.employee_id = e.id
     JOIN leave_types lt ON l.leave_type_id = lt.id
     WHERE l.employee_id = $1
     ORDER BY l.applied_on DESC`,
    [user.employee_id]
  );
  res.json({ pending_leaves: rows });
});

export default router;
