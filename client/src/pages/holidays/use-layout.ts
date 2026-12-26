import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import toast from 'react-hot-toast';

export interface Holiday {
  id: number;
  name: string;
  holiday_date: string;
  description?: string;
}

export interface HolidayForm {
  name: string;
  holiday_date: string;
  description: string;
}

export function useHolidays() {
  const { user } = useAuth();
  const isEmployer = user?.role === 'employer';

  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add form (employer)
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<HolidayForm>({ name: '', holiday_date: '', description: '' });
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

  return {
    user,
    isEmployer,
    holidays,
    loading,
    search,
    setSearch,
    open,
    setOpen,
    form,
    setForm,
    adding,
    setAdding,
    loadHolidays,
    handleSubmit,
    removeHoliday,
    filtered,
  };
}
