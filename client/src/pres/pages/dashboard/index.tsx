/**
 * Dashboard route entry — renders employer or employee layout based on role.
 */

import { useAuth } from '@/app/applayout/use-layout';
import { EmployerDashboardLayout } from './layout';
import { EmployeeDashboardLayout } from './employee-layout';

export default function Dashboard() {
  const { user } = useAuth();
  const isEmployer = user?.role === 'employer';

  return isEmployer ? <EmployerDashboardLayout /> : <EmployeeDashboardLayout />;
}
