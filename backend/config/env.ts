import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const runtimeJwtSecret = crypto.randomBytes(32).toString('hex');
const runtimeRefreshSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: (process.env.MONGODB_URI || '').trim(),
  HOTEL_ID: (process.env.HOTEL_ID || 'hotel_primary_01').trim(),
  JWT_SECRET: (process.env.JWT_SECRET || '').trim() || runtimeJwtSecret,
  JWT_REFRESH_SECRET: (process.env.JWT_REFRESH_SECRET || '').trim() || runtimeRefreshSecret,
  APP_URL: (process.env.APP_URL || '').trim(),
  IS_PROD: process.env.NODE_ENV === 'production',
} as const;
