/**
 * Employer dashboard logic hook — org-wide aggregate stats.
 * All API calls go through @app/services.
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/applayout/use-layout';
import { dashboardService } from '@/app/services/dashboardService';

export interface EmployerDashboardStats {
  total_employees: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  early_out_today: number;
  pending_leaves: number;
  total_salary_paid: number;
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

export function useEmployerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<EmployerDashboardStats>({
    total_employees: 0,
    present_today: 0,
    absent_today: 0,
    late_today: 0,
    early_out_today: 0,
    pending_leaves: 0,
    total_salary_paid: 0,
  });
  const [recent, setRecent] = useState<RecentAttendance[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<PendingLeave[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.getStats(),
      dashboardService.getRecentAttendance(),
      dashboardService.getPendingLeaves(),
    ])
      .then(([statsRes, recentRes, leavesRes]) => {
        setStats(statsRes as EmployerDashboardStats);
        setRecent(recentRes);
        setPendingLeaves(leavesRes);
      })
      .finally(() => setLoading(false));
  }, []);

  return { user, stats, recent, pendingLeaves, loading };
}

export default useEmployerDashboard;
