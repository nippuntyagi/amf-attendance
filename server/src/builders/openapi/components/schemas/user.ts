/**
 * OpenAPI schema builder: User
 * Generated from config/openapi.yaml
 */

export const UserSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    email: { type: 'string' },
    role: { type: 'string', enum: ['employer', 'employee'] },
    employee_id: { type: 'integer' },
  },
  required: ['id', 'name', 'email', 'role'],
} as const;

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'employer' | 'employee';
  employee_id?: number;
}
