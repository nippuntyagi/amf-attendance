/**
 * Dashboard controller — request/response handling for dashboard endpoints.
 */

import { Request, Response } from 'express';
import { dashboardService } from '../services/dashboard.service.js';

export const dashboardController = {
  async getStats(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const stats = await dashboardService.getStats(user);
      return res.json({ stats });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to get dashboard stats', error: err.message });
    }
  },

  async getRecentAttendance(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const rows = await dashboardService.getRecentAttendance(user);
      return res.json({ recent_attendance: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to get recent attendance', error: err.message });
    }
  },

  async getPendingLeaves(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const rows = await dashboardService.getPendingLeaves(user);
      return res.json({ pending_leaves: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to get pending leaves', error: err.message });
    }
  },
};
