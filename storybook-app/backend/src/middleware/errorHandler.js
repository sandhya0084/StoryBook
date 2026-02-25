import config from '../config/index.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  console.error(err);
  const status = err.status ?? 500;
  const message = config.nodeEnv === 'production' ? 'Something went wrong.' : err.message;
  res.status(status).json({ error: message });
}
