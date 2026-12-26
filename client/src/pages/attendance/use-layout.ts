import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

export interface AttendanceRecord {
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

export interface PunchForm {
  employee_id: string;
  punch_in: string;
  punch_out: string;
  work_date: string;
}

export interface Filters {
  employee_id: string;
  start_date: string;
  end_date: string;
  status: string;
}

export function useAttendance() {
  const { user } = useAuth();
  const { id } = useParams<{ id?: string }>();
  const isEmployer = user?.role === 'employer';
  void id;

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({
    employee_id: '',
    start_date: '',
    end_date: '',
    status: '',
  });

  // Punch form
  const [punch, setPunch] = useState<PunchForm>({
    employee_id: '',
    punch_in: '',
    punch_out: '',
    work_date: '',
  });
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

  return {
    user,
    isEmployer,
    records,
    loading,
    filters,
    setFilters,
    punch,
    setPunch,
    punchLoading,
    loadRecords,
    handlePunch,
    badgeClass,
  };
}
