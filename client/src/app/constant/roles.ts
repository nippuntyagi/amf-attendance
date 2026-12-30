/**
 * App-level role constants.
 */

export type UserRole = 'employer' | 'employee';

export const ROLES: Record<UserRole, string> = {
  employer: 'Employer',
  employee: 'Employee',
};

export const ALL_ROLES: UserRole[] = ['employer', 'employee'];

export const EMPLOYER_ROLE: UserRole = 'employer';
export const EMPLOYEE_ROLE: UserRole = 'employee';

export function hasRole(userRole: UserRole | undefined, allowed: UserRole[]): boolean {
  if (!userRole) return false;
  return allowed.includes(userRole);
}
