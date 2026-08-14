/**
 * config/env.ts
 *
 * WHY THIS EXISTS:
 * Rather than calling process.env.SOME_VAR all over the codebase (which
 * returns string | undefined and gives zero TypeScript safety), we validate
 * and export every environment variable from one central place.
 *
 * If a required variable is missing the app crashes on startup with a clear
 * message, not a cryptic error deep inside a service function.
 */

import dotenv from 'dotenv';
import path from 'path';

// Load .env file from the project root (one level above /server)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

export const env = {
  // Server
  NODE_ENV: optionalEnv('NODE_ENV', 'development'),
  PORT: parseInt(optionalEnv('PORT', '5000'), 10),
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',

  // Database
  MONGODB_URI: requireEnv('MONGODB_URI'),

  // JWT
  JWT_ACCESS_SECRET: requireEnv('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: requireEnv('JWT_REFRESH_SECRET'),
  JWT_ACCESS_EXPIRES_IN: optionalEnv('JWT_ACCESS_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: optionalEnv('JWT_REFRESH_EXPIRES_IN', '7d'),

  // Cookies
  COOKIE_SECRET: requireEnv('COOKIE_SECRET'),

  // CORS
  CLIENT_ORIGIN: optionalEnv('CLIENT_ORIGIN', 'http://localhost:5173'),

  // AI Service
  AI_SERVICE_URL: optionalEnv('AI_SERVICE_URL', 'http://localhost:8000'),
} as const;
