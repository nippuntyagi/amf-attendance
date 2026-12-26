import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import toast from 'react-hot-toast';

export interface LeaveType {
  id: number;
  name: string;
  description?: string;
  days_allowed: number;
  is_paid: boolean;
}

export interface Leave {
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

export interface ApplyForm {
  leave_type_id: string;
  start_date: string;
  end_date: string;
  days: string;
  reason: string;
}

export function useLeaves() {
  const { user } = useAuth();
  const isEmployer = user?.role === 'employer';

  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);

  // Apply form (employee)
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState<ApplyForm>({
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

  return {
    user,
    isEmployer,
    leaveTypes,
    leaves,
    loading,
    applyOpen,
    setApplyOpen,
    applyForm,
    setApplyForm,
    applying,
    reviewing,
    setReviewing,
    loadLeaveTypes,
    loadLeaves,
    handleApply,
    handleReview,
    badgeClass,
  };
}
