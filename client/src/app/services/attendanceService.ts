/**
 * Attendance service — records + manual punch.
 */

import api from './api';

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

export interface PunchForm {
  employee_id: string;
  punch_in: string;
  punch_out: string;
  work_date: string;
}

export const attendanceService = {
  getRecords: (params?: {
    employee_id?: string;
    start_date?: string;
    end_date?: string;
    status?: string;
  }) =>
    api.get<{ attendance: AttendanceRecord[] }>('/attendance', { params }).then((r) => r.data.attendance),

  punch: (payload: PunchForm & { source?: string }) =>
    api.post('/attendance/punch', payload).then((r) => r.data),
};
