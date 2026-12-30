/**
 * Client-only boot for the leaves route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Leaves from './index';

export function useBrowserInitLeaves() {
  return { pageName: 'leaves', security: 'L1Session' };
}

export default function BrowserInitLeaves() {
  return (
    <BaseBrowserInit layout={Leaves} pageName="leaves" security="L1Session" shell="app" />
  );
}
