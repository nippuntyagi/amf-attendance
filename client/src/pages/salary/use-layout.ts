import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import toast from 'react-hot-toast';

export interface SalaryRecord {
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

export interface SalaryForm {
  employee_id: string;
  month: string;
  base_salary: string;
  bonus: string;
  deductions: string;
  total_salary: string;
  paid: boolean;
}

export function useSalary() {
  const { user } = useAuth();
  const isEmployer = user?.role === 'employer';

  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ employee_id: '', month: '' });

  // Add/edit form (employer)
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<SalaryForm>({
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

  return {
    user,
    isEmployer,
    salaries,
    loading,
    filters,
    setFilters,
    open,
    setOpen,
    form,
    setForm,
    saving,
    setSaving,
    loadSalaries,
    handleSubmit,
    markPaid,
    totalPaid,
  };
}
