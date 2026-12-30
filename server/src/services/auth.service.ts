/**
 * Auth service — business logic for authentication.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, isUniqueViolation } from '../adaptors/db.js';
import { JWTPayload } from '../types.js';


const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'employer' | 'employee';
  employee_id?: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    employee_id?: number;
  };
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const { name, email, password, role, employee_id } = input;

    if (!name || !email || !password || !role) {
      throw new Error('Name, email, password and role are required');
    }
    if (!['employer', 'employee'].includes(role)) {
      throw new Error('Invalid role');
    }

    const existing = await db.queryOne('SELECT id FROM users WHERE email = $1', [email]);
    if (existing) {
      throw new Error('Email already registered');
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

    return {
      token,
      user: { id: userId, name, email, role, employee_id },
    };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const { email, password } = input;
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const user = (await db.queryOne('SELECT * FROM users WHERE email = $1', [email])) as any;
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, employee_id: user.employee_id || undefined },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES as any }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        employee_id: user.employee_id,
      },
    };
  },

  async getProfile(userId: number) {
    const user = (await db.queryOne(
      'SELECT id, name, email, role, employee_id, created_at FROM users WHERE id = $1',
      [userId]
    )) as any;
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  },
};
