/**
 * Client-only boot for the dashboard route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Dashboard from './index';

export function useBrowserInitDashboard() {
  return { pageName: 'dashboard', security: 'L1Session' };
}

export default function BrowserInitDashboard() {
  return (
    <BaseBrowserInit layout={Dashboard} pageName="dashboard" security="L1Session" shell="app" />
  );
}
