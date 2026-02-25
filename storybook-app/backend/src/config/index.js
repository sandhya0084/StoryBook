// Centralise env access — fails fast if required vars are missing
function required(key) {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export default {
  port: parseInt(process.env.PORT ?? '4000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  db: {
    host:     required('DB_HOST'),
    port:     parseInt(process.env.DB_PORT ?? '3306', 10),
    user:     required('DB_USER'),
    password: required('DB_PASSWORD'),
    database: required('DB_NAME'),
  },
  jwt: {
    secret:         required('JWT_SECRET'),
    expiresIn:      process.env.JWT_EXPIRES_IN ?? '15m',
    refreshSecret:  required('JWT_REFRESH_SECRET'),
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};
