/**
 * Holiday service — business logic for holidays.
 */

import { db } from '../adaptors/db.js';

export interface Holiday {
  id: number;
  name: string;
  holiday_date: string;
  description?: string;
  created_at?: string;
}

export interface NewHoliday {
  name: string;
  holiday_date: string;
  description?: string;
}

export const holidayService = {
  async list() {
    const rows = await db.query('SELECT * FROM holidays ORDER BY holiday_date');
    return rows;
  },

  async create(input: NewHoliday) {
    const { name, holiday_date, description } = input;
    if (!name || !holiday_date) {
      throw new Error('name and holiday_date are required');
    }

    const result = await db.run(
      'INSERT INTO holidays (name, holiday_date, description) VALUES ($1, $2, $3) RETURNING id',
      [name, holiday_date, description || null]
    );
    const id = result.lastInsertRowid as number;
    const holiday = (await db.queryOne('SELECT * FROM holidays WHERE id = $1', [id])) as Holiday;
    return holiday;
  },

  async remove(id: number) {
    const result = await db.run('DELETE FROM holidays WHERE id = $1', [id]);
    if (result.changes === 0) {
      throw new Error('Holiday not found');
    }
    return { message: 'Holiday removed' };
  },
};
