/**
 * OpenAPI schema builder: RegisterRequest
 * Generated from config/openapi.yaml
 */

export const RegisterRequestSchema = {
  type: 'object',
  required: ['name', 'email', 'password', 'role'],
  properties: {
    name: { type: 'string' },
    email: { type: 'string' },
    password: { type: 'string' },
    role: { type: 'string', enum: ['employer', 'employee'] },
  },
} as const;

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'employer' | 'employee';
}
