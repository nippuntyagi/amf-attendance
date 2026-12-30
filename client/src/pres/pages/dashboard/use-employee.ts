/**
 * Employee dashboard logic hook — personalized data visualization.
 * All API calls go through @app/services.
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/applayout/use-layout';
import { dashboardService } from '@/app/services/dashboardService';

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

export interface MyLeave {
  id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  reason: string;
  applied_on: string;
  status: string;
}

export function useEmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<EmployeeDashboardStats>({
    total_punches: 0,
    present_days: 0,
    absent_days: 0,
    late_days: 0,
    early_out_days: 0,
    total_late_minutes: 0,
    total_early_minutes: 0,
  });
  const [recent, setRecent] = useState<RecentAttendance[]>([]);
  const [myLeaves, setMyLeaves] = useState<MyLeave[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.getStats(),
      dashboardService.getRecentAttendance(),
      dashboardService.getPendingLeaves(),
    ])
      .then(([statsRes, recentRes, leavesRes]) => {
        setStats(statsRes as EmployeeDashboardStats);
        setRecent(recentRes);
        setMyLeaves(leavesRes);
      })
      .finally(() => setLoading(false));
  }, []);

  return { user, stats, recent, myLeaves, loading };
}

export default useEmployeeDashboard;
