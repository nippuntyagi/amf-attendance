/**
 * Dashboard service — stats / recent attendance / pending leaves.
 */

import api from './api';

export interface EmployerDashboardStats {
  total_employees: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  early_out_today: number;
  pending_leaves: number;
  total_salary_paid: number;
}

export interface EmployeeDashboardStats {
  total_punches: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  early_out_days: number;
  total_late_minutes: number;
  total_early_minutes: number;
}

export interface RecentAttendance {
  id: number;
  employee_code: string;
  full_name: string;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  status: string;
  late_minutes: number;
  early_minutes: number;
}

export interface PendingLeave {
  id: number;
  full_name: string;
  employee_code: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  reason: string;
  applied_on: string;
  status: string;
}

export const dashboardService = {
  getStats: () =>
    api.get<{ stats: EmployerDashboardStats | EmployeeDashboardStats }>('/dashboard/stats').then((r) => r.data.stats),

  getRecentAttendance: () =>
    api.get<{ recent_attendance: RecentAttendance[] }>('/dashboard/recent-attendance').then((r) => r.data.recent_attendance),

  getPendingLeaves: () =>
    api.get<{ pending_leaves: PendingLeave[] }>('/dashboard/pending-leaves').then((r) => r.data.pending_leaves),

  getData: () =>
    Promise.all([
      dashboardService.getStats(),
      dashboardService.getRecentAttendance(),
      dashboardService.getPendingLeaves(),
    ]).then(([stats, recent, pendingLeaves]) => ({ stats, recent, pendingLeaves })),
};
