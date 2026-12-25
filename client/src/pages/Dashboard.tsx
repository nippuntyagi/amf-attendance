import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
  Clock,
  User,
  AlertCircle,
  RotateCcw,
  FileText,
  CreditCard,
  Activity,
} from 'lucide-react';

interface DashboardStats {
  total_employees: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  early_out_today: number;
  pending_leaves: number;
  total_salary_paid: number;
}

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    total_employees: 0,
    present_today: 0,
    absent_today: 0,
    late_today: 0,
    early_out_today: 0,
    pending_leaves: 0,
    total_salary_paid: 0,
  });
  const [recent, setRecent] = useState<any[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isEmployer = user?.role === 'employer';

  useEffect(() => {
    Promise.all([
      api.get<{ stats: DashboardStats }>('/dashboard/stats'),
      api.get<{ recent_attendance: any[] }>('/dashboard/recent-attendance'),
      api.get<{ pending_leaves: any[] }>('/dashboard/pending-leaves'),
    ])
      .then(([statsRes, recentRes, leavesRes]) => {
        setStats(statsRes.data.stats);
        setRecent(recentRes.data.recent_attendance);
        setPendingLeaves(leavesRes.data.pending_leaves);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.total_employees,
      icon: User,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      title: 'Present Today',
      value: stats.present_today,
      icon: Clock,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Late Today',
      value: stats.late_today,
      icon: RotateCcw,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      title: 'Early Out Today',
      value: stats.early_out_today,
      icon: Activity,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Absent Today',
      value: stats.absent_today,
      icon: AlertCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
    {
      title: 'Pending Leaves',
      value: stats.pending_leaves,
      icon: FileText,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
    },
  ];

  const salaryCard = {
    title: 'Total Salary Paid',
    value: `₹${stats.total_salary_paid.toLocaleString()}`,
    icon: CreditCard,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user?.name} ({user?.role})
          </p>
        </div>
        <Link to="/attendance" className="btn-outline">
          View All Attendance
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.title} className="glass-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${card.bg}`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </div>
        ))}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{salaryCard.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{salaryCard.value}</p>
            </div>
            <div className={`p-3 rounded-lg ${salaryCard.bg}`}>
              <salaryCard.icon className={`w-6 h-6 ${salaryCard.color}`} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            Recent Attendance
          </h3>
          {recent.length === 0 ? (
            <p className="text-gray-500 text-sm">No recent attendance records.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-gray-200">
                    <th className="pb-3 font-medium text-gray-500">Employee</th>
                    <th className="pb-3 font-medium text-gray-500">Date</th>
                    <th className="pb-3 font-medium text-gray-500">Punch In</th>
                    <th className="pb-3 font-medium text-gray-500">Punch Out</th>
                    <th className="pb-3 font-medium text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                      <td className="py-3 text-gray-900 font-medium">
                        {r.full_name} ({r.employee_code})
                      </td>
                      <td className="py-3 text-gray-600">{r.work_date}</td>
                      <td className="py-3 text-gray-600">{r.punch_in || '—'}</td>
                      <td className="py-3 text-gray-600">{r.punch_out || '—'}</td>
                      <td className="py-3">
                        <span
                          className={`badge ${
                            r.status === 'present'
                              ? 'badge-present'
                              : r.status === 'late'
                              ? 'badge-late'
                              : 'badge-early'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            Pending Leaves
          </h3>
          {pendingLeaves.length === 0 ? (
            <p className="text-gray-500 text-sm">No pending leave requests.</p>
          ) : (
            <ul className="space-y-3">
              {pendingLeaves.map((l) => (
                <li key={l.id} className="p-3 rounded-lg border border-gray-100 bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {l.full_name} ({l.employee_code})
                      </p>
                      <p className="text-xs text-gray-500">
                        {l.leave_type} • {l.start_date} to {l.end_date} ({l.days} day{s(l.days)})
                      </p>
                    </div>
                    <span className="badge badge-pending">{l.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700">{l.reason}</p>
                </li>
              ))}
            </ul>
          )}
          {isEmployer && pendingLeaves.length > 0 && (
            <Link
              to="/leaves"
              className="mt-4 inline-block text-sm text-indigo-600 hover:underline"
            >
              Manage all leaves
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function s(n: number) {
  return n === 1 ? '' : 's';
}

export default Dashboard;
