/**
 * Client-only boot for the salary route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Salary from './index';

export function useBrowserInitSalary() {
  return { pageName: 'salary', security: 'L1Session' };
}

export default function BrowserInitSalary() {
  return (
    <BaseBrowserInit layout={Salary} pageName="salary" security="L1Session" shell="app" />
  );
}
