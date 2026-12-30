/**
 * OpenAPI schema builder: NewAttendance
 * Generated from config/openapi.yaml
 */

export const NewAttendanceSchema = {
  type: 'object',
  required: ['employee_id', 'work_date'],
  properties: {
    employee_id: { type: 'integer' },
    punch_in: { type: 'string' },
    punch_out: { type: 'string' },
    work_date: { type: 'string' },
    source: { type: 'string' },
  },
} as const;

export interface NewAttendance {
  employee_id: number;
  punch_in?: string;
  punch_out?: string;
  work_date: string;
  source?: string;
}
