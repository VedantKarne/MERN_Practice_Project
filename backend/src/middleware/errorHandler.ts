/**
 * middleware/errorHandler.ts
 *
 * Centralized error handling middleware.
 *
 * WHY CENTRALIZED:
 * Without this, every route/controller would need its own try/catch and
 * res.status().json() pattern. The logic for "how to format an error
 * response" would be duplicated dozens of times.
 *
 * With centralization, ALL errors flow to ONE place, ensuring:
 * - Consistent response format
 * - One place to add logging
 * - Easy to change format globally
 *
 * HOW EXPRESS IDENTIFIES ERROR MIDDLEWARE:
 * A middleware with exactly 4 arguments (err, req, res, next) is treated
 * as an error handler by Express. It MUST be the last middleware added.
 */

import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import { env } from '../config/env';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';

interface ErrorWithExtras extends AppError {
  errors?: Record<string, string[]>;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  // Log the error (always log stack in development)
  if (env.isDevelopment) {
    logger.error('Error:', err);
  } else {
    // In production, only log unexpected errors fully
    if (!(err instanceof AppError) || !err.isOperational) {
      logger.error('Unexpected error:', err);
    } else {
      logger.warn(`Operational error: ${err.message}`);
    }
  }

  // Handle our custom AppError
  if (err instanceof AppError) {
    const errWithExtras = err as ErrorWithExtras;
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errorCode: err.errorCode,
      ...(errWithExtras.errors && { errors: errWithExtras.errors }),
    });
    return;
  }

  // Handle Mongoose duplicate key error
  if ((err as NodeJS.ErrnoException).name === 'MongoServerError' &&
      (err as NodeJS.ErrnoException & { code?: number }).code === 11000) {
    res.status(HttpStatus.CONFLICT).json({
      success: false,
      message: 'A resource with this value already exists',
      errorCode: ErrorCode.EMAIL_ALREADY_EXISTS,
    });
    return;
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    res.status(HttpStatus.BAD_REQUEST).json({
      success: false,
      message: 'Invalid ID format',
      errorCode: ErrorCode.VALIDATION_ERROR,
    });
    return;
  }

  // Fallback: unexpected error
  // NEVER expose internal error details in production
  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: env.isProduction ? 'An unexpected error occurred' : err.message,
    errorCode: ErrorCode.INTERNAL_ERROR,
  });
}
