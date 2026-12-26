import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api';
import { User, useAuth } from '../../context/AuthContext';

export interface LoginForm {
  email: string;
  password: string;
}

export function useLogin() {
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/login', form);
      const { token, user } = res.data;
      login(token, user);
      toast.success(`Welcome back, ${user.name}`);
      window.location.href = '/dashboard';
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return { form, setForm, loading, error, handleSubmit };
}
