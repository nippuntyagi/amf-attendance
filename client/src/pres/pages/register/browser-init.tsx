/**
 * Client-only boot for the register route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import Register from './index';

export function useBrowserInitRegister() {
  return { pageName: 'register', security: 'L0Session' };
}

export default function BrowserInitRegister() {
  return (
    <BaseBrowserInit layout={Register} pageName="register" security="L0Session" shell="auth" />
  );
}
