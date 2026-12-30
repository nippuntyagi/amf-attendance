/**
 * Client-only boot for the holidays route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Holidays from './index';

export function useBrowserInitHolidays() {
  return { pageName: 'holidays', security: 'L1Session' };
}

export default function BrowserInitHolidays() {
  return (
    <BaseBrowserInit layout={Holidays} pageName="holidays" security="L1Session" shell="app" />
  );
}
