import { Pool } from 'pg';

const connectionString = process.env.SQL_CONNECTION_STRING ?? "postgresql://neondb_owner:npg_AbiFBYj1T4IM@ep-misty-bread-biaybyz8-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require://neondb_owner:npg_AbiFBYj1T4IM@ep-misty-bread-biaybyz8-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
if (!connectionString) {
  throw new Error('SQL_CONNECTION_STRING environment variable is not set');
}

const pool = new Pool({ connectionString });

export function isUniqueViolation(err: any): boolean {
  return err && (err.code === '23505' || /unique/i.test(String(err.message || err)));
}

export async function query(text: string, params?: any[]): Promise<any[]> {
  const { rows } = await pool.query(text, params);
  return rows;
}

export async function queryOne(text: string, params?: any[]): Promise<any> {
  const { rows } = await pool.query(text, params);
  return rows[0];
}

export async function run(
  text: string,
  params?: any[]
): Promise<{ lastInsertRowid: number; changes: number }> {
  let sql = text.trim();
  const isInsert = /^INSERT\s/i.test(sql);
  if (isInsert && !/RETURNING\s/i.test(sql)) {
    sql = sql.replace(/\s*;?\s*$/, ' RETURNING id');
  }
  const { rows, rowCount } = await pool.query(sql, params);
  return {
    lastInsertRowid: isInsert && rows.length > 0 ? Number(rows[0].id) : 0,
    changes: rowCount ?? 0,
  };
}

export async function exec(text: string): Promise<void> {
  await pool.query(text);
}

export const db = { query, queryOne, run, exec };
export default db;

export async function initDb(): Promise<void> {
  await pool.query('SELECT 1');
  await initSchema();
}

async function initSchema(): Promise<void> {
  // Users (employer + employee)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('employer', 'employee')),
      employee_id INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Employees
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employees (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE,
      employee_code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      department TEXT,
      designation TEXT,
      date_of_joining DATE,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);

  // Attendance punches (from biometric or CSV)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS attendance (
      id SERIAL PRIMARY KEY,
      employee_id INTEGER NOT NULL,
      punch_in TIMESTAMP,
      punch_out TIMESTAMP,
      work_date DATE NOT NULL,
      source TEXT DEFAULT 'manual',
      late_minutes INTEGER DEFAULT 0,
      early_minutes INTEGER DEFAULT 0,
      status TEXT DEFAULT 'present',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
      UNIQUE(employee_id, work_date)
    );
  `);

  // Leave types
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leave_types (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      days_allowed INTEGER DEFAULT 0,
      is_paid INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Leave applications
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leaves (
      id SERIAL PRIMARY KEY,
      employee_id INTEGER NOT NULL,
      leave_type_id INTEGER NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      days INTEGER NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'pending',
      applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      reviewed_by INTEGER,
      reviewed_at TIMESTAMP,
      review_comment TEXT,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
      FOREIGN KEY (leave_type_id) REFERENCES leave_types(id),
      FOREIGN KEY (reviewed_by) REFERENCES employees(id) ON DELETE SET NULL
    );
  `);

  // Holidays
  await pool.query(`
    CREATE TABLE IF NOT EXISTS holidays (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      holiday_date DATE NOT NULL UNIQUE,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Monthly salary
  await pool.query(`
    CREATE TABLE IF NOT EXISTS salary (
      id SERIAL PRIMARY KEY,
      employee_id INTEGER NOT NULL,
      month TEXT NOT NULL,
      base_salary REAL NOT NULL,
      bonus REAL DEFAULT 0,
      deductions REAL DEFAULT 0,
      total_salary REAL NOT NULL,
      paid INTEGER DEFAULT 0,
      paid_on TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
      UNIQUE(employee_id, month)
    );
  `);

  // Ensure leave_types.name is unique (idempotent; safe on existing tables)
  try {
    await pool.query(`ALTER TABLE leave_types ADD CONSTRAINT leave_types_name_key UNIQUE (name);`);
  } catch (_err) {
    // constraint likely already exists; ignore
  }

  // Indexes
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON attendance(employee_id, work_date);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(work_date);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_leaves_employee ON leaves(employee_id);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_leaves_status ON leaves(status);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_salary_employee_month ON salary(employee_id, month);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_employees_code ON employees(employee_code);`);
}

export async function closeDb(): Promise<void> {
  await pool.end();
}

// Postgres is server-managed; kept for API compatibility.
export function save(): void {
  // no-op
}
