import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

import Login from './pages/login';
import Register from './pages/register';
import Dashboard from './pages/dashboard';
import Attendance from './pages/attendance';
import Employees from './pages/employees';
import Leaves from './pages/leaves';
import Holidays from './pages/holidays';
import Salary from './pages/salary';
import ImportCsv from './pages/import-csv';

export function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected app routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="attendance/:id" element={<Attendance />} />
        <Route path="employees" element={<Employees />} />
        <Route path="leaves" element={<Leaves />} />
        <Route path="holidays" element={<Holidays />} />
        <Route path="salary" element={<Salary />} />
        <Route path="import-csv" element={<ImportCsv />} />
      </Route>
    </Routes>
  );
}

export default function Root() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}
