import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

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
      api.get<{ stats: EmployerDashboardStats }>('/dashboard/stats'),
      api.get<{ recent_attendance: RecentAttendance[] }>('/dashboard/recent-attendance'),
      api.get<{ pending_leaves: PendingLeave[] }>('/dashboard/pending-leaves'),
    ])
      .then(([statsRes, recentRes, leavesRes]) => {
        setStats(statsRes.data.stats);
        setRecent(recentRes.data.recent_attendance);
        setPendingLeaves(leavesRes.data.pending_leaves);
      })
      .finally(() => setLoading(false));
  }, []);

  return { user, stats, recent, pendingLeaves, loading };
}
