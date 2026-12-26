import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import toast from 'react-hot-toast';

export interface Employee {
  id: number;
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  is_active: boolean;
}

export interface EmployeeForm {
  employee_code: string;
  full_name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  date_of_joining: string;
  is_active: boolean;
}

export function useEmployees() {
  const { user } = useAuth();
  const isEmployer = user?.role === 'employer';

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Form
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<EmployeeForm>({
    employee_code: '',
    full_name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    date_of_joining: '',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const res = await api.get<{ employees: Employee[] }>('/employees');
      setEmployees(res.data.employees);
    } catch (err: any) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/employees', form);
      toast.success('Employee created');
      setOpen(false);
      setForm({
        employee_code: '',
        full_name: '',
        email: '',
        phone: '',
        department: '',
        designation: '',
        date_of_joining: '',
        is_active: true,
      });
      loadEmployees();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create employee');
    } finally {
      setSaving(false);
    }
  };

  const removeEmployee = async (id: number) => {
    if (!window.confirm('Are you sure you want to remove this employee?')) return;
    try {
      await api.delete(`/employees/${id}`);
      toast.success('Employee removed');
      loadEmployees();
    } catch (err: any) {
      toast.error('Failed to remove employee');
    }
  };

  const filtered = employees.filter(
    (e) =>
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      e.employee_code.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase())
  );

  return {
    user,
    isEmployer,
    employees,
    loading,
    search,
    setSearch,
    open,
    setOpen,
    form,
    setForm,
    saving,
    setSaving,
    loadEmployees,
    handleSubmit,
    removeEmployee,
    filtered,
  };
}
