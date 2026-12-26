import { NavLink } from 'react-router-dom';
import { Plus, Filter, ChevronRight } from 'lucide-react';
import { useAttendance } from './use-layout';

export function AttendanceLayout() {
  const {
    isEmployer,
    records,
    loading,
    filters,
    setFilters,
    punch,
    setPunch,
    punchLoading,
    handlePunch,
    badgeClass,
  } = useAttendance();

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
          <NavLink to="/attendance" className="btn-outline">
            <Plus className="w-4 h-4 mr-2" /> Record Punch
          </NavLink>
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
                onChange={(e) =>
                  setPunch({ ...punch, employee_id: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Punch In</label>
              <input
                type="time"
                className="input"
                value={punch.punch_in}
                onChange={(e) =>
                  setPunch({ ...punch, punch_in: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Punch Out</label>
              <input
                type="time"
                className="input"
                value={punch.punch_out}
                onChange={(e) =>
                  setPunch({ ...punch, punch_out: e.target.value })
                }
              />
            </div>
            <div className="flex items-end">
              <input
                type="date"
                className="input"
                value={punch.work_date}
                onChange={(e) =>
                  setPunch({ ...punch, work_date: e.target.value })
                }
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
          onClick={() => {}}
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

export default AttendanceLayout;
