/**
 * Client-only boot for the root index route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';

export function useBrowserInitIndex() {
  return { pageName: 'index', security: 'L0Session' };
}

export default function BrowserInitIndex() {
  return (
    <BaseBrowserInit layout={() => null} pageName="index" security="L0Session" shell="auth" />
  );
}
