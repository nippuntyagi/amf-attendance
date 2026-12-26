export type UserRole = 'employer' | 'employee';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  employee_id?: number;
  created_at?: string;
}

export interface Employee {
  id: number;
  user_id?: number;
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface NewEmployee {
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  is_active?: boolean;
}

export interface Attendance {
  id: number;
  employee_id: number;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  source?: string;
  late_minutes?: number;
  early_minutes?: number;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NewAttendance {
  employee_id: number;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  source?: string;
}

export interface LeaveType {
  id: number;
  name: string;
  description?: string;
  days_allowed: number;
  is_paid: boolean;
  created_at?: string;
}

export interface NewLeaveType {
  name: string;
  description?: string;
  days_allowed?: number;
  is_paid?: boolean;
}

export interface Leave {
  id: number;
  employee_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  days: number;
  reason?: string;
  status: string;
  applied_on?: string;
  reviewed_by?: number;
  reviewed_at?: string;
  review_comment?: string;
}

export interface NewLeave {
  employee_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  days: number;
  reason?: string;
}

export interface Holiday {
  id: number;
  name: string;
  holiday_date: string;
  description?: string;
  created_at?: string;
}

export interface NewHoliday {
  name: string;
  holiday_date: string;
  description?: string;
}

export interface Salary {
  id: number;
  employee_id: number;
  month: string;
  base_salary: number;
  bonus: number;
  deductions: number;
  total_salary: number;
  paid: boolean;
  paid_on?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NewSalary {
  employee_id: number;
  month: string;
  base_salary: number;
  bonus?: number;
  deductions?: number;
  total_salary: number;
  paid?: boolean;
}

export interface JWTPayload {
  id: number;
  email: string;
  role: UserRole;
  employee_id?: number;
}

export interface DashboardStats {
  total_employees: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  early_out_today: number;
  pending_leaves: number;
  total_salary_paid: number;
}

export interface AttendanceRecord {
  id: number;
  employee_code: string;
  full_name: string;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  status: string;
  late_minutes: number;
  early_minutes: number;
}
