import dotenv from 'dotenv';

// Load server/.env into process.env before any value below is read.
dotenv.config();

const jwtSecret = process.env.JWT_SECRET || 'dev-only-secret';

// Refuse to start in production with the placeholder secret, because anyone could forge tokens with it.
if (process.env.NODE_ENV === 'production' && jwtSecret === 'dev-only-secret') {
  throw new Error('Set JWT_SECRET before running in production');
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/issue_tracker',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
