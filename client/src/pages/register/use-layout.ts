import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api';
import { UserRole, useAuth } from '../../context/AuthContext';

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export function useRegister() {
  const [form, setForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    role: 'employee',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [redirecting, setRedirecting] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  // Redirect to dashboard once auth state reflects successful registration
  useEffect(() => {
    if (redirecting && isAuthenticated) {
      navigate('/dashboard', { replace: true });
      setRedirecting(false);
    }
  }, [redirecting, isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<{ token: string; user: any }>('/auth/register', form);
      login(res.data.token, res.data.user);
      setRedirecting(true);
      toast.success('Account created');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return { form, setForm, loading, error, setError, handleSubmit };
}
