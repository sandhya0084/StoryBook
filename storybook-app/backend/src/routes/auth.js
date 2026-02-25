import { Router } from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../db/index.js';
import config from '../config/index.js';
import { handleValidation } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function issueTokens(userId, username) {
  const accessToken = jwt.sign(
    { sub: userId, username },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
  const refreshToken = crypto.randomBytes(40).toString('hex');
  return { accessToken, refreshToken };
}

async function storeRefreshToken(userId, rawToken) {
  const hash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await pool.execute(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [userId, hash, expiresAt]
  );
}

// POST /api/auth/register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('username').trim().isLength({ min: 3, max: 32 }).matches(/^[a-zA-Z0-9_]+$/),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  handleValidation,
], async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email or username already taken.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)',
      [email, username, passwordHash]
    );
    const userId = result.insertId;
    const { accessToken, refreshToken } = issueTokens(userId, username);
    await storeRefreshToken(userId, refreshToken);
    res.status(201).json({ accessToken, refreshToken, username });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  handleValidation,
], async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.execute(
      'SELECT id, username, password_hash FROM users WHERE email = ?',
      [email]
    );
    const user = rows[0];
    const dummy = '$2a$12$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    const match = await bcrypt.compare(password, user?.password_hash ?? dummy);
    if (!user || !match) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const { accessToken, refreshToken } = issueTokens(user.id, user.username);
    await storeRefreshToken(user.id, refreshToken);
    res.json({ accessToken, refreshToken, username: user.username });
  } catch (err) { next(err); }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token required.' });
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const [rows] = await pool.execute(
      `SELECT rt.user_id, u.username FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = ? AND rt.expires_at > NOW()`,
      [hash]
    );
    if (!rows.length) return res.status(401).json({ error: 'Invalid or expired refresh token.' });
    const { user_id, username } = rows[0];
    await pool.execute('DELETE FROM refresh_tokens WHERE token_hash = ?', [hash]);
    const { accessToken, refreshToken: newRT } = issueTokens(user_id, username);
    await storeRefreshToken(user_id, newRT);
    res.json({ accessToken, refreshToken: newRT });
  } catch (err) { next(err); }
});

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await pool.execute('DELETE FROM refresh_tokens WHERE token_hash = ?', [hash]);
    }
    res.json({ message: 'Logged out.' });
  } catch (err) { next(err); }
});

export default router;
