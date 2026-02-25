import { Router } from 'express';
import { body, param } from 'express-validator';
import pool from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const storyRules = [
  body('title').trim().isLength({ min: 1, max: 200 }),
  body('content').trim().isLength({ min: 1, max: 100000 }),
  body('is_published').optional().isBoolean(),
  handleValidation,
];

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, title, is_published, created_at, updated_at FROM stories WHERE user_id = ? ORDER BY updated_at DESC',
      [req.user.sub]
    );
    res.json(rows);
  } catch (err) { next(err); }
});

router.get('/:id', [param('id').isInt({ min: 1 }), handleValidation], async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM stories WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.sub]
    );
    if (!rows.length) return res.status(404).json({ error: 'Story not found.' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

router.post('/', storyRules, async (req, res, next) => {
  try {
    const { title, content, is_published = false } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO stories (user_id, title, content, is_published) VALUES (?, ?, ?, ?)',
      [req.user.sub, title, content, is_published ? 1 : 0]
    );
    res.status(201).json({ id: result.insertId, title, is_published });
  } catch (err) { next(err); }
});

router.put('/:id', [param('id').isInt({ min: 1 }), ...storyRules], async (req, res, next) => {
  try {
    const { title, content, is_published } = req.body;
    const [result] = await pool.execute(
      'UPDATE stories SET title=?, content=?, is_published=? WHERE id=? AND user_id=?',
      [title, content, is_published ? 1 : 0, req.params.id, req.user.sub]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Story not found.' });
    res.json({ message: 'Story updated.' });
  } catch (err) { next(err); }
});

router.delete('/:id', [param('id').isInt({ min: 1 }), handleValidation], async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM stories WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.sub]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Story not found.' });
    res.json({ message: 'Story deleted.' });
  } catch (err) { next(err); }
});

export default router;
