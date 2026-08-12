/**
 * controllers/auth.controller.ts
 *
 * WHAT CONTROLLERS DO:
 * - Read from req (body, params, cookies, user)
 * - Call the service with extracted data
 * - Set the response status and body
 * - Set cookies
 *
 * WHAT CONTROLLERS DO NOT DO:
 * - Business logic (that's the service's job)
 * - Database queries (that's the repository's job)
 * - Input validation (that's the validate middleware's job)
 */

import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants/httpStatus';
import {
  REFRESH_TOKEN_COOKIE_NAME,
  refreshTokenCookieOptions,
} from '../utils/jwt';

// ─── Register ────────────────────────────────────────────────────────────────

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await authService.register(req.body);

  // Set refresh token as httpOnly cookie (not accessible via JS)
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, tokens.refreshToken, refreshTokenCookieOptions());

  res.status(HttpStatus.CREATED).json({
    success: true,
    message: 'Registration successful',
    data: {
      user,
      accessToken: tokens.accessToken,
    },
  });
});

// ─── Login ────────────────────────────────────────────────────────────────────

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await authService.login(req.body);

  res.cookie(REFRESH_TOKEN_COOKIE_NAME, tokens.refreshToken, refreshTokenCookieOptions());

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Login successful',
    data: {
      user,
      accessToken: tokens.accessToken,
    },
  });
});

// ─── Refresh ──────────────────────────────────────────────────────────────────

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const incomingRefreshToken = req.cookies[REFRESH_TOKEN_COOKIE_NAME] as string | undefined;

  if (!incomingRefreshToken) {
    return res.status(HttpStatus.UNAUTHORIZED).json({
      success: false,
      message: 'No refresh token provided',
      errorCode: 'REFRESH_TOKEN_NOT_FOUND',
    });
  }

  const tokens = await authService.refresh(incomingRefreshToken);

  // Set the new refresh token cookie
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, tokens.refreshToken, refreshTokenCookieOptions());

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Token refreshed',
    data: {
      accessToken: tokens.accessToken,
    },
  });
});

// ─── Logout ───────────────────────────────────────────────────────────────────

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies[REFRESH_TOKEN_COOKIE_NAME] as string | undefined;

  if (refreshToken) {
    await authService.logout(refreshToken);
  }

  // Clear the cookie
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, { path: '/' });

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Logout successful',
    data: null,
  });
});

// ─── Me ──────────────────────────────────────────────────────────────────────

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  // req.user is attached by the authenticate middleware
  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Current user retrieved',
    data: {
      user: req.user,
    },
  });
});
