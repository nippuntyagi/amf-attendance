/**
 * Holiday route handlers — wires /api/holidays routes to holiday controller.
 */

import { Router } from 'express';
import { holidayController } from '../src/controllers/holiday.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.get('/', authenticate, holidayController.list);
router.post('/', authenticate, holidayController.create);
router.delete('/:id', authenticate, holidayController.remove);

export default router;
