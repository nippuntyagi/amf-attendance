/**
 * Leave controller — request/response handling for leave endpoints.
 */

import { Request, Response } from 'express';
import { leaveService } from '../services/leave.service.js';

export const leaveController = {
  // Leave types
  async listTypes(req: Request, res: Response) {
    try {
      const rows = await leaveService.listTypes();
      return res.json({ leave_types: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to list leave types', error: err.message });
    }
  },

  async createType(req: Request, res: Response) {
    try {
      const leaveType = await leaveService.createType(req.body);
      return res.status(201).json({ message: 'Leave type created', leave_type: leaveType });
    } catch (err: any) {
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to create leave type', error: err.message });
    }
  },

  // Leaves
  async list(req: Request, res: Response) {
    try {
      const filters = {
        employee_id: req.query.employee_id as string,
        status: req.query.status as string,
      };
      const rows = await leaveService.list(filters);
      return res.json({ leaves: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to list leaves', error: err.message });
    }
  },

  async apply(req: Request, res: Response) {
    try {
      const leave = await leaveService.apply(req.body);
      return res.status(201).json({ message: 'Leave applied', leave });
    } catch (err: any) {
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to apply leave', error: err.message });
    }
  },

  async review(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { status, review_comment, reviewed_by } = req.body;
      const updated = await leaveService.review(id, status, reviewed_by, review_comment);
      return res.json({ message: `Leave ${status}`, leave: updated });
    } catch (err: any) {
      if (err.message === 'Leave not found') {
        return res.status(404).json({ message: 'Leave not found' });
      }
      if (err.message.includes("status must be")) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to review leave', error: err.message });
    }
  },
};
