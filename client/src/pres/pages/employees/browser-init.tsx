/**
 * Client-only boot for the employees route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Employees from './index';

export function useBrowserInitEmployees() {
  return { pageName: 'employees', security: 'L1Session' };
}

export default function BrowserInitEmployees() {
  return (
    <BaseBrowserInit layout={Employees} pageName="employees" security="L1Session" shell="app" />
  );
}
