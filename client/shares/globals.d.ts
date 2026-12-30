/**
 * Global type declarations for the Biometric Attendance Dashboard frontend.
 *
 * Declares ambient types and import alias modules so TypeScript resolves
 * extensionless imports across the @app / @pres / @shares boundaries.
 */

declare interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  employee_id?: number;
}

declare type UserRole = 'employer' | 'employee';

declare interface SSRContext {
  token: string | null;
  user: any | null;
}

declare interface PaginatedResponse<T> {
  data: T[];
  total: number;
}

declare interface RouteDef {
  route: string;              // e.g. "GET /dashboard"
  pageName: string;           // e.g. "dashboard"
  handler: string;            // e.g. "./build/app/handelers/dashboard"
  security: 'L0Session' | 'L1Session' | 'L2Session' | 'L3Session';
  expSvcOperation: string;    // backend service operation name
  isAjax: boolean;            // true for /ajax/* JSON endpoints
  tracking: { flagEnabled: boolean };
  i18n: { preload: string[] };
}

declare interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

/** Import alias resolution (Vite + tsconfig path aliases) */
declare module '@app/*' {
  const _: any;
  export default _;
}
declare module '@pres/*' {
  const _: any;
  export default _;
}
declare module '@shares/*' {
  const _: any;
  export default _;
}
declare module 'react-router-dom/server.mjs' {
  export const StaticRouter: any;
  export const useLocation: any;
  export const useParams: any;
  export const useNavigate: any;
}
