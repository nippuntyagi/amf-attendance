/**
 * App-level API endpoint path constants.
 * All HTTP paths the frontend calls; backend prefix handled by the axios baseURL (/api).
 */

export const API = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  DASHBOARD: {
    STATS: '/dashboard/stats',
    RECENT_ATTENDANCE: '/dashboard/recent-attendance',
    PENDING_LEAVES: '/dashboard/pending-leaves',
  },
  ATTENDANCE: {
    LIST: '/attendance',
    PUNCH: '/attendance/punch',
  },
  EMPLOYEES: {
    LIST: '/employees',
    CREATE: '/employees',
    REMOVE: (id: number | string) => `/employees/${id}`,
  },
  LEAVES: {
    LIST: '/leaves',
  },
  HOLIDAYS: {
    LIST: '/holidays',
  },
  SALARY: {
    LIST: '/salary',
  },
  IMPORT_CSV: {
    LIST: '/import-csv',
  },
} as const;
