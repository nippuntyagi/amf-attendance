import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db.js';
import { authenticate, JWT_SECRET } from '../middleware/auth.js';
import { UserRole } from '../types.js';

const router = Router();
const JWT_EXPIRES: string = process.env.JWT_EXPIRES || '7d';

interface RegisterBody {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  employee_id?: number;
}

interface LoginBody {
  email: string;
  password: string;
}

/** Register a new user */
router.post('/register', async (req: Request<{}, {}, RegisterBody>, res: Response) => {
  try {
    const { name, email, password, role, employee_id } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password and role are required' });
    }
    if (!['employer', 'employee'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const existing = await db.queryOne('SELECT id FROM users WHERE email = $1', [email]);
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (name, email, password_hash, role, employee_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [name, email, passwordHash, role, employee_id || null]
    );

    const userId = result.lastInsertRowid as number;
    const token = jwt.sign(
      { id: userId, email, role, employee_id: employee_id || undefined },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES as any }
    );

    res.status(201).json({
      message: 'Registered successfully',
      token,
      user: { id: userId, name, email, role, employee_id },
    });
  } catch (err: any) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

/** Login */
router.post('/login', async (req: Request<{}, {}, LoginBody>, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = (await db.queryOne('SELECT * FROM users WHERE email = $1', [email])) as any;
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, employee_id: user.employee_id || undefined },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES as any }
    );

    res.json({
      message: 'Logged in successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        employee_id: user.employee_id,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

/** Get current user profile */
router.get('/me', authenticate, async (req: Request, res: Response) => {
  const user = (await db.queryOne(
    'SELECT id, name, email, role, employee_id, created_at FROM users WHERE id = $1',
    [(req as any).user?.id]
  )) as any;
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ user });
});

export default router;
