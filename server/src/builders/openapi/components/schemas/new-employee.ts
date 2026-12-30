/**
 * OpenAPI schema builder: NewEmployee
 * Generated from config/openapi.yaml
 */

export const NewEmployeeSchema = {
  type: 'object',
  required: ['employee_code', 'full_name', 'email'],
  properties: {
    employee_code: { type: 'string' },
    full_name: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    department: { type: 'string' },
    designation: { type: 'string' },
    date_of_joining: { type: 'string' },
    is_active: { type: 'boolean' },
  },
} as const;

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
