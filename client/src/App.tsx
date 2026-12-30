/**
 * App router — routes generated from routes.json (SSOT).
 *
 * Schema per route entry:
 *   route: "GET /dashboard"            (method + path)
 *   pageName: "dashboard"              -> maps to BROWSER_INIT_MAP[pageName]
 *   security: "L0Session" | "L1Session" (L0 = public, L1 = signin required)
 *   isAjax: true                       -> JSON endpoint, SSR server handles it,
 *                                        NOT registered as a React Router route
 *   handler: "./build/app/handelers/*" (metadata, build-time reference)
 *
 * L0Session routes render without auth wrapper.
 * L1Session routes wrap the browser-init in ProtectedRoute.
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './app/applayout/use-layout';
import { AuthProvider } from './app/applayout/use-layout';
import { ProtectedRoute } from '@/pres/components/ProtectedRoute';
import { ErrorBoundary } from '@/pres/pages/base/error-boundary';

import BrowserInitLogin from '@/pres/pages/login/browser-init';
import BrowserInitRegister from '@/pres/pages/register/browser-init';
import BrowserInitIndex from '@/pres/pages/index/browser-init';
import BrowserInitDashboard from '@/pres/pages/dashboard/browser-init';
import BrowserInitAttendance from '@/pres/pages/attendance/browser-init';
import BrowserInitEmployees from '@/pres/pages/employees/browser-init';
import BrowserInitLeaves from '@/pres/pages/leaves/browser-init';
import BrowserInitHolidays from '@/pres/pages/holidays/browser-init';
import BrowserInitSalary from '@/pres/pages/salary/browser-init';
import BrowserInitImportCsv from '@/pres/pages/import-csv/browser-init';

// Route definitions loaded from routes.json (SSOT).
import routesDef from '../routes.json';

const BROWSER_INIT_MAP: Record<string, React.ComponentType> = {
  login: BrowserInitLogin,
  register: BrowserInitRegister,
  index: BrowserInitIndex,
  dashboard: BrowserInitDashboard,
  attendance: BrowserInitAttendance,
  employees: BrowserInitEmployees,
  leaves: BrowserInitLeaves,
  holidays: BrowserInitHolidays,
  salary: BrowserInitSalary,
  'import-csv': BrowserInitImportCsv,
};

interface AppProps {
  initialToken?: string | null;
  initialUser?: any | null;
}

/**
 * App shell — renders routes. Must be a child of AuthProvider so useAuth() works.
 */
function AppShell() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  const routes: any[] = routesDef.routes;

  // Only non-AJAX routes become React Router routes.
  const pageRoutes = routes.filter((r: any) => !r.isAjax);

  return (
    <Routes>
      {pageRoutes.map((r: any) => {
        const BrowserInit = BROWSER_INIT_MAP[r.pageName];
        const element = (
          <ErrorBoundary>
            <BrowserInit />
          </ErrorBoundary>
        );
        const routeElement =
          r.security === 'L1Session' ? (
            <ProtectedRoute>{element}</ProtectedRoute>
          ) : (
            element
          );
        return (
          <Route
            key={r.route}
            path={r.route.replace('GET ', '')}
            element={routeElement}
          />
        );
      })}

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export function App({ initialToken = null, initialUser = null }: AppProps = {}) {
  return (
    <AuthProvider initialToken={initialToken} initialUser={initialUser}>
      <AppShell />
    </AuthProvider>
  );
}

export default function Root() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
