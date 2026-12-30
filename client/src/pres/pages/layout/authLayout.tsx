/**
 * Shared auth shell layout — centered card.
 * Used by login and register pages.
 */

import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full">{<Outlet />}</div>
    </div>
  );
}

export default AuthLayout;
