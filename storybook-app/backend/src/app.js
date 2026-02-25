import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import config from './config/index.js';
import authRouter from './routes/auth.js';
import storiesRouter from './routes/stories.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
app.use(express.json({ limit: '200kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20,
  message: { error: 'Too many requests, please try again later.' } });

app.use('/api/auth',    authLimiter, authRouter);
app.use('/api/stories', storiesRouter);
app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));
app.use(errorHandler);

export default app;
