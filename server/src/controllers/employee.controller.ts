/**
 * Employee controller — request/response handling for employee endpoints.
 */

import { Request, Response } from 'express';
import { employeeService } from '../services/employee.service.js';

export const employeeController = {
  async list(req: Request, res: Response) {
    try {
      const filters = {
        search: req.query.search as string,
        is_active: req.query.is_active !== undefined ? req.query.is_active === 'true' : undefined,
      };
      const rows = await employeeService.list(filters);
      return res.json({ employees: rows });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to list employees', error: err.message });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const employee = await employeeService.getById(id);
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      return res.json({ employee });
    } catch (err: any) {
      return res.status(500).json({ message: 'Failed to get employee', error: err.message });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const employee = await employeeService.create(req.body);
      return res.status(201).json({ message: 'Employee created', employee });
    } catch (err: any) {
      if (err.message === 'Employee code or email already exists') {
        return res.status(409).json({ message: 'Employee code or email already exists' });
      }
      if (err.message.includes('required')) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Failed to create employee', error: err.message });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const employee = await employeeService.update(id, req.body);
      return res.json({ message: 'Employee updated', employee });
    } catch (err: any) {
      if (err.message === 'Employee not found') {
        return res.status(404).json({ message: 'Employee not found' });
      }
      if (err.message === 'No fields to update') {
        return res.status(400).json({ message: 'No fields to update' });
      }
      return res.status(500).json({ message: 'Failed to update employee', error: err.message });
    }
  },

  async remove(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await employeeService.remove(id);
      return res.json({ message: 'Employee removed' });
    } catch (err: any) {
      if (err.message === 'Employee not found') {
        return res.status(404).json({ message: 'Employee not found' });
      }
      return res.status(500).json({ message: 'Failed to remove employee', error: err.message });
    }
  },
};
