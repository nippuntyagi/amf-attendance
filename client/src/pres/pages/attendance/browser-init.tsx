/**
 * Client-only boot for the attendance route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Attendance from './index';

export function useBrowserInitAttendance() {
  return { pageName: 'attendance', security: 'L1Session' };
}

export default function BrowserInitAttendance() {
  return (
    <BaseBrowserInit layout={Attendance} pageName="attendance" security="L1Session" shell="app" />
  );
}
