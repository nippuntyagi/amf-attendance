/**
 * Employer dashboard UI — org-wide aggregate stats + recent attendance + pending leaves.
 * Pure presentational; reads from useEmployerDashboard.
 */

import { NavLink } from 'react-router-dom';
import {
  Clock,
  User,
  AlertCircle,
  RotateCcw,
  FileText,
  CreditCard,
  Activity,
} from 'lucide-react';
import { useEmployerDashboard } from './use-layout';

const statCards = [
  { title: 'Total Employees', icon: User, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { title: 'Present Today', icon: Clock, color: 'text-green-600', bg: 'bg-green-50' },
  { title: 'Late Today', icon: RotateCcw, color: 'text-orange-600', bg: 'bg-orange-50' },
  { title: 'Early Out Today', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
  { title: 'Absent Today', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  { title: 'Pending Leaves', icon: FileText, color: 'text-yellow-600', bg: 'bg-yellow-50' },
] as const;

const salaryCard = {
  title: 'Total Salary Paid',
  icon: CreditCard,
  color: 'text-emerald-600',
  bg: 'bg-emerald-50',
} as const;

export function EmployerDashboardLayout() {
  const { stats, recent, pendingLeaves, loading } = useEmployerDashboard();

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Organization overview at a glance</p>
        </div>
        <NavLink to="/attendance" className="btn-outline">
          View All Attendance
        </NavLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((card) => {
          const value = (stats as any)[card.title.toLowerCase().replace(' ', '_')];
          return (
            <div key={card.title} className="glass-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.bg}`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </div>
          );
        })}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{salaryCard.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                ₹{stats.total_salary_paid.toLocaleString()}
              </p>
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
          {pendingLeaves.length > 0 && (
            <NavLink
              to="/leaves"
              className="mt-4 inline-block text-sm text-indigo-600 hover:underline"
            >
              Manage all leaves
            </NavLink>
          )}
        </div>
      </div>
    </div>
  );
}

function s(n: number) {
  return n === 1 ? '' : 's';
}

export default EmployerDashboardLayout;
