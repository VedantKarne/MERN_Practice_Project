/**
 * utils/jwt.ts
 *
 * JWT utility functions isolated into one file.
 *
 * WHY ISOLATED:
 * Controllers and services should not import jsonwebtoken directly.
 * Centralizing token creation/verification here means:
 * - Easy to change the algorithm or add claims in one place
 * - Easy to mock in unit tests
 * - No duplicate jwt.sign(...) calls scattered across files
 */

import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';

export interface AccessTokenPayload {
  userId: string;
  email: string;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string; // DB _id of the RefreshToken document
}

// ─── Access Token ────────────────────────────────────────────────────────────

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: 'taskflow-api',
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError('Access token expired', HttpStatus.UNAUTHORIZED, ErrorCode.TOKEN_EXPIRED);
    }
    throw new AppError('Invalid access token', HttpStatus.UNAUTHORIZED, ErrorCode.INVALID_TOKEN);
  }
}

// ─── Refresh Token ───────────────────────────────────────────────────────────

export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    issuer: 'taskflow-api',
  } as jwt.SignOptions);
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(
        'Refresh token expired',
        HttpStatus.UNAUTHORIZED,
        ErrorCode.TOKEN_EXPIRED
      );
    }
    throw new AppError(
      'Invalid refresh token',
      HttpStatus.UNAUTHORIZED,
      ErrorCode.INVALID_TOKEN
    );
  }
}

// ─── Cookie helpers ──────────────────────────────────────────────────────────

export const REFRESH_TOKEN_COOKIE_NAME = 'taskflow_refresh_token';

export function refreshTokenCookieOptions(): object {
  return {
    httpOnly: true, // Not accessible via document.cookie (XSS protection)
    secure: env.isProduction, // HTTPS only in production
    sameSite: 'lax' as const, // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    path: '/',
  };
}
