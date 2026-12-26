import { useAuth } from '../../context/AuthContext';
import { EmployerDashboardLayout } from './layout';
import { EmployeeDashboardLayout } from './employee-layout';

export default function Dashboard() {
  const { user } = useAuth();
  const isEmployer = user?.role === 'employer';

  return isEmployer ? <EmployerDashboardLayout /> : <EmployeeDashboardLayout />;
}
