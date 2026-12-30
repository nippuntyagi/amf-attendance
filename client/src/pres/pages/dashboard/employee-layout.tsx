/**
 * Employee dashboard UI — personalized data visualization.
 * Pure presentational; reads from useEmployeeDashboard.
 */

import { NavLink } from 'react-router-dom';
import { Clock, Activity, FileText, CreditCard } from 'lucide-react';
import { useEmployeeDashboard } from './use-employee';

function AttendanceChart({ recent }: { recent: any[] }) {
  const counts = recent.reduce(
    (acc: Record<string, number>, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    },
    {},
  );

  const max = Math.max(...Object.values(counts).map(Number), 1);

  const statusColor: Record<string, string> = {
    present: '#10b981',
    late: '#f59e0b',
    early_out: '#3b82f6',
    absent: '#ef4444',
  };

  return (
    <div className="glass-card p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Activity className="w-4 h-4 text-indigo-600" />
        Recent Attendance Overview
      </h3>
      <div className="flex items-end gap-2 h-32">
        {['present', 'late', 'early_out', 'absent'].map((status) => {
          const value = counts[status] || 0;
          const height = Math.max((value / max) * 100, 10);
          return (
            <div
              key={status}
              className="flex flex-col items-center gap-1 w-full"
              title={`${status}: ${value}`}
            >
              <div
                className={`w-full rounded-t ${statusColor[status] || '#94a3b8'}`}
                style={{ height: `${height}%` }}
              />
              <span className="text-xs text-gray-500 capitalize">{status}</span>
              <span className="text-xs font-medium text-gray-900">{value}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-gray-500">
        Based on {recent.length} recent record{recent.length === 1 ? '' : 's'}.
      </p>
    </div>
  );
}

export function EmployeeDashboardLayout() {
  const { stats, recent, myLeaves, loading } = useEmployeeDashboard();

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600">
            Your personal attendance and leave summary
          </p>
        </div>
        <NavLink to="/attendance" className="btn-outline">
          View All Attendance
        </NavLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="glass-card p-6">
          <p className="text-sm font-medium text-gray-500">Total Punches</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total_punches}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm font-medium text-gray-500 text-green-600">Present Days</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.present_days}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm font-medium text-gray-500 text-orange-600">Late Days</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.late_days}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm font-medium text-gray-500 text-red-600">Absent Days</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.absent_days}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceChart recent={recent} />
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            My Leave Applications
          </h3>
          {myLeaves.length === 0 ? (
            <p className="text-gray-500 text-sm">No leave applications found.</p>
          ) : (
            <ul className="space-y-3">
              {myLeaves.map((l) => (
                <li key={l.id} className="p-3 rounded-lg border border-gray-100 bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{l.leave_type}</p>
                      <p className="text-xs text-gray-500">
                        {l.start_date} to {l.end_date} ({l.days} day{s(l.days)})
                      </p>
                    </div>
                    <span className={`badge ${l.status === 'approved' ? 'badge-present' : l.status === 'rejected' ? 'badge-early' : 'badge-pending'}`}>
                      {l.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700">{l.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            Quick Actions
          </h3>
          <ul className="space-y-3">
            <li>
              <NavLink
                to="/attendance"
                className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800"
              >
                <Clock className="w-4 h-4" /> Record / View Attendance
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/leaves"
                className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800"
              >
                <FileText className="w-4 h-4" /> Apply for Leave
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function s(n: number) {
  return n === 1 ? '' : 's';
}

export default EmployeeDashboardLayout;
