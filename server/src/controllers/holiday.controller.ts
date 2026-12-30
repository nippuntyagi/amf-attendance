/**
 * Holiday controller — request/response handling for holiday endpoints.
 */

import { Request, Response } from 'express';
import { holidayService } from '../services/holiday.service.js';

export const holidayController = {
  async list(req: Request, res: Response) {
    try {
      const rows = await holidayService.list();
      return res.json({ holidays: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to list holidays', error: err.message });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const holiday = await holidayService.create(req.body);
      return res.status(201).json({ message: 'Holiday created', holiday });
    } catch (err: any) {
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to create holiday', error: err.message });
    }
  },

  async remove(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await holidayService.remove(id);
      return res.json({ message: 'Holiday removed' });
    } catch (err: any) {
      if (err.message === 'Holiday not found') {
        return res.status(404).json({ message: 'Holiday not found' });
      }
      return res.status(500).json({ message: 'Failed to remove holiday', error: err.message });
    }
  },
};
