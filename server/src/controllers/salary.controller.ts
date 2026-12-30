/**
 * Salary controller — request/response handling for salary endpoints.
 */

import { Request, Response } from 'express';
import { salaryService } from '../services/salary.service.js';

export const salaryController = {
  async list(req: Request, res: Response) {
    try {
      const filters = {
        employee_id: req.query.employee_id as string,
        month: req.query.month as string,
      };
      const rows = await salaryService.list(filters);
      return res.json({ salary: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to list salary', error: err.message });
    }
  },

  async upsert(req: Request, res: Response) {
    try {
      const row = await salaryService.upsert(req.body);
      const existing = await salaryService.list({ employee_id: String(req.body.employee_id), month: req.body.month });
      const isUpdate = existing.length > 0;
      const status = isUpdate ? 200 : 201;
      return res.status(status).json({ message: isUpdate ? 'Salary updated' : 'Salary created', salary: row });
    } catch (err: any) {
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to save salary', error: err.message });
    }
  },

  async markPaid(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await salaryService.markPaid(id);
      return res.json({ message: 'Salary marked as paid' });
    } catch (err: any) {
      if (err.message === 'Salary record not found') {
        return res.status(404).json({ message: 'Salary record not found' });
      }
      return res.status(500).json({ message: 'Failed to mark salary as paid', error: err.message });
    }
  },
};
