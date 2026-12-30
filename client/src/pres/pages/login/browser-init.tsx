/**
 * Client-only boot for the login route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Login from './index';

export function useBrowserInitLogin() {
  return { pageName: 'login', security: 'L0Session' };
}

export default function BrowserInitLogin() {
  return (
    <BaseBrowserInit layout={Login} pageName="login" security="L0Session" shell="auth" />
  );
}
