/**
 * OpenAPI schema builder: AuthResponse
 * Generated from config/openapi.yaml
 */

export const AuthResponseSchema = {
  type: 'object',
  properties: {
    token: { type: 'string' },
    user: { $ref: '#/components/schemas/User' },
  },
  required: ['token', 'user'],
} as const;

export interface AuthResponse {
  token: string;
  user: User;
}

import { User } from './user.js';
