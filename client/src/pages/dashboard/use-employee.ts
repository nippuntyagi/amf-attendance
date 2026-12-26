import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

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
      api.get<{ stats: EmployeeDashboardStats; personal?: any }>('/dashboard/stats'),
      api.get<{ recent_attendance: RecentAttendance[] }>('/dashboard/recent-attendance'),
      api.get<{ pending_leaves: MyLeave[] }>('/dashboard/pending-leaves'),
    ])
      .then(([statsRes, recentRes, leavesRes]) => {
        setStats(statsRes.data.stats);
        setRecent(recentRes.data.recent_attendance);
        setMyLeaves(leavesRes.data.pending_leaves);
      })
      .finally(() => setLoading(false));
  }, []);

  return { user, stats, recent, myLeaves, loading };
}
