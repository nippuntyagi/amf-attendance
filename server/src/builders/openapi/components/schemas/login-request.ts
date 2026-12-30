/**
 * OpenAPI schema builder: LoginRequest
 * Generated from config/openapi.yaml
 */

export const LoginRequestSchema = {
  type: 'object',
  required: ['email', 'password'],
  properties: {
    email: { type: 'string' },
    password: { type: 'string' },
  },
} as const;

export interface LoginRequest {
  email: string;
  password: string;
}
