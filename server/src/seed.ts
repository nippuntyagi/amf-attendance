import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db, { initDb } from './db.js';

async function seed() {
  console.log('Seeding database...');

  // Leave types
  const leaveTypes = [
    { name: 'Sick Leave', description: 'Leave for medical reasons', days_allowed: 10, is_paid: true },
    { name: 'Casual Leave', description: 'Personal/urgent leave', days_allowed: 8, is_paid: true },
    { name: 'Earned Leave', description: 'Planned vacation leave', days_allowed: 12, is_paid: true },
    { name: 'Leave Without Pay', description: 'Unpaid leave', days_allowed: 0, is_paid: false },
  ];
  for (const lt of leaveTypes) {
    await db.run(
      'INSERT INTO leave_types (name, description, days_allowed, is_paid) VALUES ($1, $2, $3, $4) ON CONFLICT (name) DO NOTHING',
      [lt.name, lt.description, lt.days_allowed, lt.is_paid ? 1 : 0]
    );
  }

  // Holidays
  const holidays = [
    { name: 'New Year', holiday_date: '2025-01-01', description: 'New Year holiday' },
    { name: 'Republic Day', holiday_date: '2025-01-26', description: 'Republic Day holiday' },
    { name: 'Independence Day', holiday_date: '2025-08-15', description: 'Independence Day holiday' },
    { name: 'Gandhi Jayanti', holiday_date: '2025-10-02', description: 'Gandhi Jayanti holiday' },
    { name: 'Christmas', holiday_date: '2025-12-25', description: 'Christmas holiday' },
  ];
  for (const h of holidays) {
    await db.run(
      'INSERT INTO holidays (name, holiday_date, description) VALUES ($1, $2, $3) ON CONFLICT (holiday_date) DO NOTHING',
      [h.name, h.holiday_date, h.description]
    );
  }

  // Employer user
  const employerPassword = await bcrypt.hash('password', 10);
  const employerResult = await db.run(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING RETURNING id',
    ['Demo Employer', 'employer@demo.com', employerPassword, 'employer']
  );

  let employerUser = (await db.queryOne('SELECT id FROM users WHERE email = $1', ['employer@demo.com'])) as { id: number };
  if (!employerUser && employerResult.lastInsertRowid) {
    employerUser = { id: employerResult.lastInsertRowid };
  }

  // Employee user
  const employeePassword = await bcrypt.hash('password', 10);
  await db.run(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING RETURNING id',
    ['John Doe', 'john@demo.com', employeePassword, 'employee']
  );

  let employeeUser = (await db.queryOne('SELECT id FROM users WHERE email = $1', ['john@demo.com'])) as { id: number };
  if (!employeeUser) {
    // fetch existing id
    const u = await db.queryOne('SELECT id FROM users WHERE email = $1', ['john@demo.com']);
    employeeUser = u as { id: number };
  }

  // Employees
  await db.run(
    `INSERT INTO employees (user_id, employee_code, full_name, email, phone, department, designation, date_of_joining, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1) ON CONFLICT (employee_code) DO NOTHING RETURNING id`,
    [employerUser.id, 'EMP001', 'Demo Employer', 'employer@demo.com', '+1234567890', 'Management', 'Employer', '2024-01-01']
  );

  await db.run(
    `INSERT INTO employees (user_id, employee_code, full_name, email, phone, department, designation, date_of_joining, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1) ON CONFLICT (employee_code) DO NOTHING RETURNING id`,
    [employeeUser.id, 'EMP002', 'John Doe', 'john@demo.com', '+1234567891', 'Engineering', 'Software Engineer', '2024-03-15']
  );

  // Link users to their employee records (back-reference users.employee_id -> employees.id)
  const employerEmpRow = (await db.queryOne('SELECT id FROM employees WHERE employee_code = $1', ['EMP001'])) as { id: number };
  const johnEmpRow = (await db.queryOne('SELECT id FROM employees WHERE employee_code = $1', ['EMP002'])) as { id: number };

  await db.run('UPDATE users SET employee_id = $1 WHERE id = $2 AND role = $3', [employerEmpRow.id, employerUser.id, 'employer']);
  await db.run('UPDATE users SET employee_id = $1 WHERE id = $2 AND role = $3', [johnEmpRow.id, employeeUser.id, 'employee']);

  console.log('Seed complete.');
  console.log('Employer: employer@demo.com / password');
  console.log('Employee: john@demo.com / password');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
