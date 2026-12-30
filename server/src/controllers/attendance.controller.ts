/**
 * Attendance controller — request/response handling for attendance endpoints.
 */

import { Request, Response } from 'express';
import { attendanceService } from '../services/attendance.service.js';

export const attendanceController = {
  async list(req: Request, res: Response) {
    try {
      const filters = {
        employee_id: req.query.employee_id as string,
        start_date: req.query.start_date as string,
        end_date: req.query.end_date as string,
        status: req.query.status as string,
      };
      const rows = await attendanceService.list(filters);
      return res.json({ attendance: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to list attendance', error: err.message });
    }
  },

  async getToday(req: Request, res: Response) {
    try {
      const result = await attendanceService.getToday();
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to get today attendance', error: err.message });
    }
  },

  async punch(req: Request, res: Response) {
    try {
      const record = await attendanceService.punch(req.body);
      return res.status(201).json({ message: 'Attendance recorded', attendance: record });
    } catch (err: any) {
      if (err.message === 'Attendance already recorded for this date') {
        return res.status(409).json({ message: 'Attendance already recorded for this date' });
      }
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to record attendance', error: err.message });
    }
  },

  async punchOut(req: Request, res: Response) {
    try {
      const { employee_id, punch_out } = req.body;
      const updated = await attendanceService.punchOut(employee_id, punch_out);
      return res.json({ message: 'Punched out', attendance: updated });
    } catch (err: any) {
      if (err.message.includes('required') || err.message === 'No punch-in record found for today') {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to punch out', error: err.message });
    }
  },

  async importCsv(req: Request, res: Response) {
    try {
      const { file_path } = req.body as { file_path?: string };
      if (!file_path) {
        return res.status(400).json({ message: 'file_path is required' });
      }
      const result = await attendanceService.importCsv(file_path);
      return res.json(result);
    } catch (err: any) {
      if (err.message === 'CSV file not found') {
        return res.status(404).json({ message: 'CSV file not found' });
      }
      if (err.message.includes('CSV must have')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'CSV import failed', error: err.message });
    }
  },
};
