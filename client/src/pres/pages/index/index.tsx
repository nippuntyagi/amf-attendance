/**
 * Root landing page — redirects to /dashboard or /login.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/applayout/use-layout';

export default function IndexPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;
    navigate(isAuthenticated ? '/dashboard' : '/login', { replace: true });
  }, [isLoading, isAuthenticated, navigate]);

  return null;
}
