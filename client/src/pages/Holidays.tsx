import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { Calendar, Plus, Trash2, Search } from 'lucide-react';

interface Holiday {
  id: number;
  name: string;
  holiday_date: string;
  description?: string;
}

export function Holidays() {
  const { user } = useAuth();
    const isEmployer = user?.role === 'employer';

  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add form (employer)
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', holiday_date: '', description: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadHolidays();
  }, []);

  const loadHolidays = async () => {
    try {
      const res = await api.get<{ holidays: Holiday[] }>('/holidays');
      setHolidays(res.data.holidays);
    } catch (err: any) {
      toast.error('Failed to load holidays');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      await api.post('/holidays', form);
      toast.success('Holiday added');
      setOpen(false);
      setForm({ name: '', holiday_date: '', description: '' });
      loadHolidays();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add holiday');
    } finally {
      setAdding(false);
    }
  };

  const removeHoliday = async (id: number) => {
    if (!window.confirm('Remove this holiday?')) return;
    try {
      await api.delete(`/holidays/${id}`);
      toast.success('Holiday removed');
      loadHolidays();
    } catch (err: any) {
      toast.error('Failed to remove holiday');
    }
  };

  const filtered = holidays.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      (h.description && h.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Holidays</h1>
          <p className="text-gray-600">
            View company holidays
          </p>
        </div>
        {isEmployer && (
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4 mr-2" /> Add Holiday
          </button>
        )}
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          className="input pl-9 w-full md:w-80"
          placeholder="Search holidays"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Holiday</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Description</th>
                {isEmployer && (
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-gray-500">
                    No holidays found.
                  </td>
                </tr>
              ) : (
                filtered.map((h) => (
                  <tr key={h.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{h.name}</td>
                    <td className="px-4 py-3 text-gray-600">{h.holiday_date}</td>
                    <td className="px-4 py-3 text-gray-600">{h.description || '—'}</td>
                    {isEmployer && (
                      <td className="px-4 py-3">
                        <button
                          onClick={() => removeHoliday(h.id)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Add Holiday Modal */}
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
              <Trash2 className="w-6 h-6 rotate-90" />
            </button>
            <h3 className="text-lg font-bold text-gray-900 mb-6">Add Holiday</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Holiday Name</label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Independence Day"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
                  <input
                    className="input"
                    type="date"
                    required
                    value={form.holiday_date}
                    onChange={(e) =>
                      setForm({ ...form, holiday_date: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                <input
                  className="input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional description"
                />
              </div>
              <button
                type="submit"
                disabled={adding}
                className="btn-primary w-full"
              >
                {adding ? 'Adding...' : 'Add Holiday'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Holidays;
