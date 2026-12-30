/**
 * Dashboard route handlers — wires /api/dashboard routes to dashboard controller.
 */

import { Router } from 'express';
import { dashboardController } from '../src/controllers/dashboard.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.get('/stats', authenticate, dashboardController.getStats);
router.get('/recent-attendance', authenticate, dashboardController.getRecentAttendance);
router.get('/pending-leaves', authenticate, dashboardController.getPendingLeaves);

export default router;
