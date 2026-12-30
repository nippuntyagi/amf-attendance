/**
 * Auth controller — request/response handling for auth endpoints.
 */

import { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const result = await authService.register(req.body);
      return res.status(201).json({
        message: 'Registered successfully',
        token: result.token,
        user: result.user,
      });
    } catch (err: any) {
      if (err.message === 'Email already registered') {
        return res.status(409).json({ message: 'Email already registered' });
      }
      if (err.message === 'Invalid role') {
        return res.status(400).json({ message: 'Invalid role' });
      }
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Registration failed', error: err.message });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const result = await authService.login(req.body);
      return res.json({
        message: 'Logged in successfully',
        token: result.token,
        user: result.user,
      });
    } catch (err: any) {
      if (err.message === 'Invalid credentials' || err.message.includes('required')) {
        return res.status(401).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Login failed', error: err.message });
    }
  },

  async me(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.id;
      const user = await authService.getProfile(userId);
      return res.json({ user });
    } catch (err: any) {
      if (err.message === 'User not found') {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.status(500).json({ message: 'Failed to get profile', error: err.message });
    }
  },
};
