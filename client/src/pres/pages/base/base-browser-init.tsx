/**
 * Base browser-init wrapper.
 *
 * Each feature's browser-init.tsx calls baseBrowserInit(Layout) to wire up
 * shared initialization (error boundary, jQuery, SVG, etc.) and render the
 * feature's page layout inside the app shell (Sidebar + content area) for
 * authenticated (L1Session) routes.
 */

import { useEffect, ComponentType } from 'react';
import { Sidebar } from '@/pres/components/Sidebar';

export interface BaseBrowserInitProps {
  layout: ComponentType;
  pageName?: string;
  security?: string;
  i18nPreload?: string[];
  /** 'app' wraps in Sidebar shell; 'auth' renders page as-is (login/register). */
  shell?: 'app' | 'auth';
}

export function BaseBrowserInit({
  layout: PageLayout,
  pageName,
  security,
  i18nPreload = [],
  shell = 'app',
}: BaseBrowserInitProps) {
  // Client-only initialization runs after mount
  useEffect(() => {
    // Initialize jQuery if present
    if (typeof window !== 'undefined' && !(window as any).$ ) {
      // jQuery is expected to be loaded via init-jquery.js in index.html or base
    }

    // Initialize SVG if present
    if (typeof document !== 'undefined') {
      // SVG initialization placeholder
    }

    // Preload i18n content if configured
    if (i18nPreload.length > 0) {
      // i18n preload hook placeholder
    }
  }, [pageName, security, i18nPreload]);

  const useAppShell = shell === 'app' || security === 'L1Session';

  if (!useAppShell) {
    // Auth pages (login/register) render without the sidebar shell
    return <PageLayout />;
  }

  // App pages: Sidebar on left, page content on right
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64">
        <PageLayout />
      </div>
    </div>
  );
}

export default BaseBrowserInit;
