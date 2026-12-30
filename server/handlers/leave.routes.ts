/**
 * Leave route handlers — wires /api/leaves routes to leave controller.
 */

import { Router } from 'express';
import { leaveController } from '../src/controllers/leave.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.get('/types', authenticate, leaveController.listTypes);
router.post('/types', authenticate, leaveController.createType);
router.get('/', authenticate, leaveController.list);
router.post('/', authenticate, leaveController.apply);
router.patch('/:id/review', authenticate, leaveController.review);

export default router;
