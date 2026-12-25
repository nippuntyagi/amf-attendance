import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { useParams, Link } from 'react-router-dom';
import { Clock, User, Filter, Plus, ChevronRight } from 'lucide-react';

interface AttendanceRecord {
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

export function Attendance() {
  const { user } = useAuth();
    const { id } = useParams<{ id?: string }>();
  const isEmployer = user?.role === 'employer';
  const viewingOwn = !id || Number(id) === user?.employee_id;

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ employee_id: '', start_date: '', end_date: '', status: '' });

  // Punch form
  const [punch, setPunch] = useState({ employee_id: '', punch_in: '', punch_out: '', work_date: '' });
  const [punchLoading, setPunchLoading] = useState(false);

  useEffect(() => {
    loadRecords();
  }, [filters]);

  const loadRecords = async () => {
    const params = new URLSearchParams();
    if (filters.employee_id) params.set('employee_id', filters.employee_id);
    if (filters.start_date) params.set('start_date', filters.start_date);
    if (filters.end_date) params.set('end_date', filters.end_date);
    if (filters.status) params.set('status', filters.status);

    // Employees can only see their own
    let url = `/attendance?${params.toString()}`;
    if (!isEmployer && user?.employee_id) {
      url = `/attendance?${params.toString()}&employee_id=${user.employee_id}`;
    }

    try {
      const res = await api.get<{ attendance: AttendanceRecord[] }>(url);
      setRecords(res.data.attendance);
    } catch (err: any) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  const handlePunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setPunchLoading(true);
    try {
      const empId = isEmployer && punch.employee_id ? Number(punch.employee_id) : user?.employee_id;
      if (!empId) throw new Error('No employee context');
      await api.post('/attendance/punch', {
        employee_id: empId,
        punch_in: punch.punch_in || undefined,
        punch_out: punch.punch_out || undefined,
        work_date: punch.work_date,
        source: 'manual',
      });
      toast.success('Attendance recorded');
      setPunch({ employee_id: '', punch_in: '', punch_out: '', work_date: '' });
      loadRecords();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record attendance');
    } finally {
      setPunchLoading(false);
    }
  };

  const badgeClass = (status: string) => {
    switch (status) {
      case 'present': return 'badge badge-present';
      case 'late': return 'badge badge-late';
      case 'early_out': return 'badge badge-early';
      default: return 'badge';
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
          <p className="text-gray-600">
            Track employee punch-in and punch-out records
          </p>
        </div>
        {isEmployer && (
          <Link to="/attendance" className="btn-outline">
            <Plus className="w-4 h-4 mr-2" /> Record Punch
          </Link>
        )}
      </div>

      {/* Punch form (employer) */}
      {isEmployer && (
        <div className="glass-card p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-600" />
            Record Manual Punch
          </h3>
          <form onSubmit={handlePunch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Employee</label>
              <input
                className="input"
                placeholder="employee_id"
                value={punch.employee_id}
                onChange={(e) => setPunch({ ...punch, employee_id: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Punch In</label>
              <input
                type="time"
                className="input"
                value={punch.punch_in}
                onChange={(e) => setPunch({ ...punch, punch_in: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Punch Out</label>
              <input
                type="time"
                className="input"
                value={punch.punch_out}
                onChange={(e) => setPunch({ ...punch, punch_out: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <input
                type="date"
                className="input"
                value={punch.work_date}
                onChange={(e) => setPunch({ ...punch, work_date: e.target.value })}
              />
            </div>
            <div className="col-span-4 md:col-span-3 flex items-end">
              <button
                type="submit"
                disabled={punchLoading}
                className="btn-primary"
              >
                {punchLoading ? 'Recording...' : 'Record Punch'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Filter by date (YYYY-MM-DD)"
            value={filters.start_date}
            onChange={(e) =>
              setFilters({ ...filters, start_date: e.target.value })
            }
          />
        </div>
        <select
          className="select w-auto md:w-48"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Status</option>
          <option value="present">Present</option>
          <option value="late">Late</option>
          <option value="early_out">Early Out</option>
          <option value="absent">Absent</option>
        </select>
        <button
          onClick={loadRecords}
          className="btn-outline"
        >
          <ChevronRight className="w-4 h-4 mr-1" /> Apply
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Punch In
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Punch Out
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Late Min
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Early Min
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {r.full_name} <span className="text-xs text-gray-500 ml-2">({r.employee_code})</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.work_date}</td>
                    <td className="px-4 py-3 text-gray-600">{r.punch_in || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{r.punch_out || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{r.late_minutes}</td>
                    <td className="px-4 py-3 text-gray-600">{r.early_minutes}</td>
                    <td className="px-4 py-3">
                      <span className={badgeClass(r.status)}>{r.status}</span>
                    </td>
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

export default Attendance;
