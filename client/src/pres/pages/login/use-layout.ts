/**
 * Login page logic hook — state, API calls, handlers.
 * All API calls go through @app/services.
 */

import { useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '@/app/services/authService';
import { useAuth } from '@/app/applayout/use-layout';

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
      const res = await authService.login(form);
      const { token, user } = res;
      login(token, user as import('@/app/applayout/use-layout').User);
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
