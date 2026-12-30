/**
 * Auth service — all auth API calls.
 */

import api from './api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: 'employer' | 'employee';
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    employee_id?: number;
  };
}

export const authService = {
  login: (payload: LoginPayload) =>
    api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>('/auth/register', payload).then((r) => r.data),

  logout: () => api.post('/auth/logout').then((r) => r.data),

  me: (token: string) =>
    api.get<{ user: AuthResponse['user'] }>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.data),
};
