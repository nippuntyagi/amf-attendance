/**
 * Employee route handlers — wires /api/employees routes to employee controller.
 */

import { Router } from 'express';
import { employeeController } from '../src/controllers/employee.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.get('/', authenticate, employeeController.list);
router.get('/:id', authenticate, employeeController.getById);
router.post('/', authenticate, employeeController.create);
router.put('/:id', authenticate, employeeController.update);
router.delete('/:id', authenticate, employeeController.remove);

export default router;
