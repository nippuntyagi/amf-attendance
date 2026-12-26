import { Router, Request, Response } from 'express';
import db, { isUniqueViolation } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { Holiday, NewHoliday } from '../types.js';

const router = Router();

/** List holidays */
router.get('/', authenticate, async (_req: Request, res: Response) => {
  const rows = await db.query('SELECT * FROM holidays ORDER BY holiday_date');
  res.json({ holidays: rows });
});

/** Create holiday (employer only) */
router.post('/', authenticate, async (req: Request<{}, {}, NewHoliday>, res: Response) => {
  const { name, holiday_date, description } = req.body;
  if (!name || !holiday_date) {
    return res.status(400).json({ message: 'name and holiday_date are required' });
  }
  try {
    const result = await db.run(
      'INSERT INTO holidays (name, holiday_date, description) VALUES ($1, $2, $3) RETURNING id',
      [name, holiday_date, description || null]
    );
    const id = result.lastInsertRowid as number;
    const holiday = (await db.queryOne('SELECT * FROM holidays WHERE id = $1', [id])) as Holiday;
    res.status(201).json({ message: 'Holiday created', holiday });
  } catch (err: any) {
    if (isUniqueViolation(err)) {
      return res.status(409).json({ message: 'Holiday already exists for this date' });
    }
    res.status(500).json({ message: 'Failed to create holiday', error: err.message });
  }
});

/** Delete holiday (employer only) */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM holidays WHERE id = $1', [id]);
  if (result.changes === 0) {
    return res.status(404).json({ message: 'Holiday not found' });
  }
  res.json({ message: 'Holiday removed' });
});

export default router;
