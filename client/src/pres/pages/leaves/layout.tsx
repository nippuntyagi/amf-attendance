/**
 * Leaves page UI — pure presentational.
 */

import { Plus } from 'lucide-react';
import { useLeaves } from './use-layout';

export function LeavesLayout() {
  const {
    isEmployer,
    leaves,
    loading,
    handleReview,
    reviewing,
    badgeClass,
  } = useLeaves();

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leaves</h1>
          <p className="text-gray-600">
            Manage leave applications and approvals
          </p>
        </div>
        {!isEmployer && (
          <button
            onClick={() => {}}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" /> Apply for Leave
          </button>
        )}
        {isEmployer && (
          <button
            onClick={() => {}}
            className="btn-outline"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Leave Type
          </button>
        )}
      </div>

      {/* Leave list */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Leave Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">From</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">To</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Days</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Applied</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                {isEmployer && (
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : leaves.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-gray-500">
                    No leave records found.
                  </td>
                </tr>
              ) : (
                leaves.map((l) => (
                  <tr key={l.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {l.employee_name || '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{l.leave_type_name || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{l.start_date}</td>
                    <td className="px-4 py-3 text-gray-600">{l.end_date}</td>
                    <td className="px-4 py-3 text-gray-600">{l.days}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {l.applied_on || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={badgeClass(l.status)}>{l.status}</span>
                    </td>
                    {isEmployer && l.status === 'pending' && (
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReview(l.id, 'approved')}
                            disabled={reviewing[l.id]}
                            className="px-3 py-1.5 text-xs bg-green-50 text-green-700 rounded hover:bg-green-100 disabled:opacity-50"
                          >
                            {reviewing[l.id] ? '...' : 'Approve'}
                          </button>
                          <button
                            onClick={() => handleReview(l.id, 'rejected')}
                            disabled={reviewing[l.id]}
                            className="px-3 py-1.5 text-xs bg-red-50 text-red-700 rounded hover:bg-red-100 disabled:opacity-50"
                          >
                            {reviewing[l.id] ? '...' : 'Reject'}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default LeavesLayout;
