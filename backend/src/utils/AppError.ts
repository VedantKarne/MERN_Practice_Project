/**
 * utils/AppError.ts
 *
 * WHY A CUSTOM ERROR CLASS:
 * JavaScript's built-in Error only has `message`. We need to attach
 * HTTP status codes and machine-readable error codes so our centralized
 * error handler can send a proper response without guessing.
 *
 * HOW IT FLOWS:
 * Service throws AppError → asyncHandler catches it → passes to next() →
 * Express errorHandler middleware reads statusCode + errorCode →
 * sends structured JSON response.
 */

import { HttpStatusCode } from '../constants/httpStatus';
import { ErrorCodeType } from '../constants/errorCodes';

export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly errorCode: ErrorCodeType;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: HttpStatusCode,
    errorCode: ErrorCodeType,
    isOperational = true
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errorCode = errorCode;
    // isOperational = true means "we threw this intentionally"
    // isOperational = false means "unexpected crash" (not used for AppError)
    this.isOperational = isOperational;

    // Restore prototype chain (needed when extending built-ins in TypeScript)
    Object.setPrototypeOf(this, AppError.prototype);

    // Capture a clean stack trace that starts at the throw site, not here
    Error.captureStackTrace(this, this.constructor);
  }
}
