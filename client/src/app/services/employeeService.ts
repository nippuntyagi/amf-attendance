/**
 * Employee service — CRUD for employees.
 */

import api from './api';

export interface Employee {
  id: number;
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  is_active: boolean;
}

export interface EmployeeForm {
  employee_code: string;
  full_name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  date_of_joining: string;
  is_active: boolean;
}

export const employeeService = {
  getEmployees: () => api.get<{ employees: Employee[] }>('/employees').then((r) => r.data.employees),

  createEmployee: (form: EmployeeForm) => api.post('/employees', form).then((r) => r.data),

  removeEmployee: (id: number) => api.delete(`/employees/${id}`).then((r) => r.data),
};
