/**
 * Auth route handlers — wires /api/auth routes to auth controller.
 */

import { Router } from 'express';
import { authController } from '../src/controllers/auth.controller.js';
import { authenticate } from '../src/middleware/auth.js';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.me);

export default router;
