/**
 * Salary service — salary records.
 */

import api from './api';

export interface SalaryRecord {
  id: number;
  employee_code: string;
  full_name: string;
  month: string;
  amount: number;
  status: string;
}

export const salaryService = {
  getSalary: () => api.get<{ salary: SalaryRecord[] }>('/salary').then((r) => r.data.salary),
};
