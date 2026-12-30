/**
 * Attendance route handlers — wires /api/attendance routes to attendance controller.
 */

import { Router } from 'express';
import { attendanceController } from '../src/controllers/attendance.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.get('/', authenticate, attendanceController.list);
router.get('/today', authenticate, attendanceController.getToday);
router.post('/punch', authenticate, attendanceController.punch);
router.post('/punch-out', authenticate, attendanceController.punchOut);
router.post('/import-csv', authenticate, attendanceController.importCsv);

export default router;
