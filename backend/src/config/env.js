import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isTest = process.env.NODE_ENV === 'test';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isTest,
  port: Number(process.env.PORT || 5000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  db: {
    host: isTest ? (process.env.TEST_DB_HOST || process.env.DB_HOST || 'localhost') : (process.env.DB_HOST || 'localhost'),
    port: Number(isTest ? (process.env.TEST_DB_PORT || process.env.DB_PORT || 5432) : (process.env.DB_PORT || 5432)),
    database: isTest ? (process.env.TEST_DB_NAME || 'event_booking_test') : (process.env.DB_NAME || 'event_booking_dev'),
    user: isTest ? (process.env.TEST_DB_USER || process.env.DB_USER || 'postgres') : (process.env.DB_USER || 'postgres'),
    password: isTest ? (process.env.TEST_DB_PASSWORD || process.env.DB_PASSWORD || '') : (process.env.DB_PASSWORD || ''),
  },
  jwt: {
    secret: process.env.JWT_SECRET || (isTest ? 'test-jwt-secret-key-at-least-32-chars' : ''),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
  adminSeed: {
    name: process.env.ADMIN_NAME || 'System Admin',
    email: process.env.ADMIN_EMAIL || '',
    password: process.env.ADMIN_PASSWORD || '',
  },
};
