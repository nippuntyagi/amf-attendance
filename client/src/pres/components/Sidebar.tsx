/**
 * Sidebar navigation — role-filtered nav items.
 * Presentational; reads user/logout from useAuth.
 */

import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/applayout/use-layout';
import {
  LayoutDashboard,
  Clock,
  FileText,
  Users,
  Calendar,
  CreditCard,
  LogOut,
  Upload,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: ('employer' | 'employee')[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['employer', 'employee'] },
  { label: 'Attendance', href: '/attendance', icon: Clock, roles: ['employer', 'employee'] },
  { label: 'Employees', href: '/employees', icon: Users, roles: ['employer'] },
  { label: 'Leaves', href: '/leaves', icon: FileText, roles: ['employer', 'employee'] },
  { label: 'Holidays', href: '/holidays', icon: Calendar, roles: ['employer', 'employee'] },
  { label: 'Salary', href: '/salary', icon: CreditCard, roles: ['employer', 'employee'] },
  { label: 'Import CSV', href: '/import-csv', icon: Upload, roles: ['employer'] },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 w-64 bg-white border-r border-gray-200 transform -translate-x-full lg:translate-x-0 transition-transform duration-300">
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
        <span className="text-lg font-bold text-indigo-600 flex items-center gap-2">
          🕒 BioTrack
        </span>
      </div>

      <nav className="mt-6 px-3 space-y-1">
        {navItems
          .filter((item) => item.roles.includes(user!.role as any))
          .map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
        <p className="text-xs text-gray-500 mt-3 text-center">
          {user?.role === 'employer' ? 'Employer Portal' : 'Employee Portal'}
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
