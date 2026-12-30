/**
 * Shared app shell layout — sidebar + content area.
 * Used by all authenticated feature pages.
 */

import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/pres/components/Sidebar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64">
        <Outlet />
      </div>
    </div>
  );
}

export default AppLayout;
