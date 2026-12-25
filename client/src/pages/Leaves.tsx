import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { FileText, Plus, Clock, CheckCircle2, XCircle, Calendar, Search } from 'lucide-react';

interface LeaveType {
  id: number;
  name: string;
  description?: string;
  days_allowed: number;
  is_paid: boolean;
}

interface Leave {
  id: number;
  employee_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  days: number;
  reason?: string;
  status: string;
  applied_on?: string;
  leave_type_name?: string;
  employee_name?: string;
}

export function Leaves() {
  const { user } = useAuth();
    const isEmployer = user?.role === 'employer';

  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);

  // Apply form (employee)
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({
    leave_type_id: '',
    start_date: '',
    end_date: '',
    days: '',
    reason: '',
  });
  const [applying, setApplying] = useState(false);

  // Review (employer)
  const [reviewing, setReviewing] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    loadLeaveTypes();
    loadLeaves();
  }, []);

  const loadLeaveTypes = async () => {
    try {
      const res = await api.get<{ leave_types: LeaveType[] }>('/leaves/types');
      setLeaveTypes(res.data.leave_types);
    } catch (err: any) {
      toast.error('Failed to load leave types');
    }
  };

  const loadLeaves = async () => {
    try {
      const params = new URLSearchParams();
      if (!isEmployer && user?.employee_id) {
        params.set('employee_id', String(user.employee_id));
      }
      const res = await api.get<{ leaves: Leave[] }>(`/leaves?${params.toString()}`);
      setLeaves(res.data.leaves);
    } catch (err: any) {
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    try {
      await api.post('/leaves', {
        employee_id: user?.employee_id,
        leave_type_id: Number(applyForm.leave_type_id),
        start_date: applyForm.start_date,
        end_date: applyForm.end_date,
        days: Number(applyForm.days),
        reason: applyForm.reason,
      });
      toast.success('Leave applied');
      setApplyOpen(false);
      setApplyForm({ leave_type_id: '', start_date: '', end_date: '', days: '', reason: '' });
      loadLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to apply leave');
    } finally {
      setApplying(false);
    }
  };

  const handleReview = async (leaveId: number, status: 'approved' | 'rejected') => {
    setReviewing({ ...reviewing, [leaveId]: true });
    try {
      await api.patch(`/leaves/${leaveId}/review`, {
        status,
        reviewed_by: user?.employee_id,
      });
      toast.success(`Leave ${status}`);
      loadLeaves();
    } catch (err: any) {
      toast.error(`Failed to ${status} leave`);
    } finally {
      setReviewing({ ...reviewing, [leaveId]: false });
    }
  };

  const badgeClass = (status: string) => {
    switch (status) {
      case 'pending': return 'badge badge-pending';
      case 'approved': return 'badge badge-approved';
      case 'rejected': return 'badge badge-rejected';
      default: return 'badge';
    }
  };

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
            onClick={() => setApplyOpen(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" /> Apply for Leave
          </button>
        )}
        {isEmployer && (
          <button
            onClick={() => setApplyOpen(true)}
            className="btn-outline"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Leave Type
          </button>
        )}
      </div>

      {/* Leave Types (employer) */}
      {isEmployer && leaveTypes.length > 0 && (
        <div className="glass-card p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Leave Types</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {leaveTypes.map((t) => (
              <div key={t.id} className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                <p className="text-sm font-medium text-gray-900">{t.name}</p>
                <p className="text-xs text-gray-500">{t.days_allowed} days allowed</p>
                <p className="text-xs text-gray-500 mt-1">
                  {t.is_paid ? 'Paid' : 'Unpaid'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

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

      {/* Apply / Leave Type Modal */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setApplyOpen(false)}
          />
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md relative z-10">
            <button
              onClick={() => setApplyOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <XCircle className="w-6 h-6" />
            </button>
            {isEmployer ? (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-6">Add Leave Type</h3>
                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Leave Type Name</label>
                    <input
                      className="input"
                      required
                      value={applyForm.leave_type_id}
                      onChange={(e) => setApplyForm({ ...applyForm, leave_type_id: e.target.value })}
                      placeholder="e.g. Sick Leave"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Days Allowed</label>
                    <input
                      className="input"
                      type="number"
                      value={applyForm.days}
                      onChange={(e) => setApplyForm({ ...applyForm, days: e.target.value })}
                      placeholder="10"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                    <textarea
                      className="input"
                      value={applyForm.reason}
                      onChange={(e) => setApplyForm({ ...applyForm, reason: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyForm.start_date === 'on'}
                      onChange={(e) =>
                        setApplyForm({ ...applyForm, start_date: e.target.checked ? 'on' : '' })
                      }
                    />
                    Paid leave
                  </label>
                  <button type="submit" disabled={applying} className="btn-primary w-full">
                    {applying ? 'Creating...' : 'Create Leave Type'}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-6">Apply for Leave</h3>
                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Leave Type</label>
                    <select
                      className="select"
                      required
                      value={applyForm.leave_type_id}
                      onChange={(e) =>
                        setApplyForm({ ...applyForm, leave_type_id: e.target.value })
                      }
                    >
                      <option value="">Select leave type</option>
                      {leaveTypes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.days_allowed} days)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
                      <input
                        className="input"
                        type="date"
                        required
                        value={applyForm.start_date}
                        onChange={(e) =>
                          setApplyForm({ ...applyForm, start_date: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
                      <input
                        className="input"
                        type="date"
                        required
                        value={applyForm.end_date}
                        onChange={(e) =>
                          setApplyForm({ ...applyForm, end_date: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Number of Days</label>
                    <input
                      className="input"
                      type="number"
                      required
                      value={applyForm.days}
                      onChange={(e) => setApplyForm({ ...applyForm, days: e.target.value })}
                      placeholder="1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Reason</label>
                    <textarea
                      className="input"
                      required
                      value={applyForm.reason}
                      onChange={(e) => setApplyForm({ ...applyForm, reason: e.target.value })}
                      rows={3}
                      placeholder="Reason for leave..."
                    />
                  </div>
                  <button type="submit" disabled={applying} className="btn-primary w-full">
                    {applying ? 'Applying...' : 'Apply for Leave'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Leaves;
