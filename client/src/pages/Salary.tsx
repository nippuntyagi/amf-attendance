import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { CreditCard, Plus, Search, ChevronRight } from 'lucide-react';

interface SalaryRecord {
  id: number;
  employee_id: number;
  month: string;
  base_salary: number;
  bonus: number;
  deductions: number;
  total_salary: number;
  paid: boolean;
  paid_on?: string;
  full_name?: string;
  employee_code?: string;
}

export function Salary() {
  const { user } = useAuth();
    const isEmployer = user?.role === 'employer';

  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ employee_id: '', month: '' });

  // Add/edit form (employer)
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    employee_id: '',
    month: '',
    base_salary: '',
    bonus: '',
    deductions: '',
    total_salary: '',
    paid: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSalaries();
  }, [filters]);

  const loadSalaries = async () => {
    const params = new URLSearchParams();
    if (filters.employee_id) params.set('employee_id', filters.employee_id);
    if (filters.month) params.set('month', filters.month);
    if (!isEmployer && user?.employee_id) {
      params.set('employee_id', String(user.employee_id));
    }
    try {
      const res = await api.get<{ salary: SalaryRecord[] }>(`/salary?${params.toString()}`);
      setSalaries(res.data.salary);
    } catch (err: any) {
      toast.error('Failed to load salary records');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/salary', {
        employee_id: isEmployer ? Number(form.employee_id) : (user?.employee_id || 0),
        month: form.month,
        base_salary: Number(form.base_salary || 0),
        bonus: Number(form.bonus || 0),
        deductions: Number(form.deductions || 0),
        total_salary: Number(form.total_salary || 0),
        paid: form.paid,
      });
      toast.success('Salary record saved');
      setOpen(false);
      setForm({
        employee_id: '',
        month: '',
        base_salary: '',
        bonus: '',
        deductions: '',
        total_salary: '',
        paid: false,
      });
      loadSalaries();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save salary');
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (id: number) => {
    try {
      await api.patch(`/salary/${id}/pay`);
      toast.success('Marked as paid');
      loadSalaries();
    } catch (err: any) {
      toast.error('Failed to mark as paid');
    }
  };

  const totalPaid = salaries
    .filter((s) => s.paid)
    .reduce((acc, s) => acc + s.total_salary, 0);

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Salary</h1>
          <p className="text-gray-600">
            Manage monthly salary records for employees
          </p>
        </div>
        {isEmployer && (
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4 mr-2" /> Add Salary Record
          </button>
        )}
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <div className="glass-card p-6">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              Total Salary Paid
            </p>
            <p className="text-2xl font-bold text-gray-900">
              ₹{totalPaid.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex-1">
          <div className="glass-card p-6">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              Total Records
            </p>
            <p className="text-2xl font-bold text-gray-900">{salaries.length}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-4">
        <div className="relative">
          <input
            className="input pl-9 w-full md:w-64"
            placeholder="Filter by month (YYYY-MM)"
            value={filters.month}
            onChange={(e) => setFilters({ ...filters, month: e.target.value })}
          />
        </div>
        <button
          onClick={loadSalaries}
          className="btn-outline"
        >
          <ChevronRight className="w-4 h-4 mr-1" /> Apply
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Month</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Base</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Bonus</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Deductions</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Total</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Paid</th>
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
              ) : salaries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-gray-500">
                    No salary records found.
                  </td>
                </tr>
              ) : (
                salaries.map((s) => (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {s.full_name || '—'} ({s.employee_code || '—'})
                    </td>
                    <td className="px-4 py-3 text-gray-600">{s.month}</td>
                    <td className="px-4 py-3 text-gray-600">₹{s.base_salary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600">₹{s.bonus.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600">₹{s.deductions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      ₹{s.total_salary.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${
                          s.paid ? 'badge-approved' : 'badge-pending'
                        }`}
                      >
                        {s.paid ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    {isEmployer && !s.paid && (
                      <td className="px-4 py-3">
                        <button
                          onClick={() => markPaid(s.id)}
                          className="px-3 py-1.5 text-xs bg-green-50 text-green-700 rounded hover:bg-green-100"
                        >
                          Mark Paid
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Salary Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md relative z-10">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <ChevronRight className="w-6 h-6 rotate-90" />
            </button>
            <h3 className="text-lg font-bold text-gray-900 mb-6">
              {isEmployer ? 'Add Salary Record' : 'Your Salary'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isEmployer && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Employee</label>
                  <input
                    className="input"
                    required
                    type="number"
                    value={form.employee_id}
                    onChange={(e) =>
                      setForm({ ...form, employee_id: e.target.value })
                    }
                    placeholder="Employee ID"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Month (YYYY-MM)</label>
                  <input
                    className="input"
                    required
                    value={form.month}
                    onChange={(e) => setForm({ ...form, month: e.target.value })}
                    placeholder="2025-01"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Base Salary</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={form.base_salary}
                    onChange={(e) => setForm({ ...form, base_salary: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Bonus</label>
                  <input
                    className="input"
                    type="number"
                    value={form.bonus}
                    onChange={(e) => setForm({ ...form, bonus: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Deductions</label>
                  <input
                    className="input"
                    type="number"
                    value={form.deductions}
                    onChange={(e) => setForm({ ...form, deductions: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Total Salary</label>
                <input
                  className="input"
                  required
                  type="number"
                  value={form.total_salary}
                  onChange={(e) => setForm({ ...form, total_salary: e.target.value })}
                />
              </div>
              {isEmployer && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.paid}
                    onChange={(e) => setForm({ ...form, paid: e.target.checked })}
                  />
                  Mark as paid
                </label>
              )}
              <button
                type="submit"
                disabled={saving}
                className="btn-primary w-full"
              >
                {saving ? 'Saving...' : 'Save Salary Record'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Salary;
