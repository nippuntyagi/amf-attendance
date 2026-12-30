/**
 * Salary route handlers — wires /api/salary routes to salary controller.
 */

import { Router } from 'express';
import { salaryController } from '../src/controllers/salary.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.get('/', authenticate, salaryController.list);
router.post('/', authenticate, salaryController.upsert);
router.patch('/:id/pay', authenticate, salaryController.markPaid);

export default router;
