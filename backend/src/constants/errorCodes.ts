/**
 * constants/errorCodes.ts
 *
 * Machine-readable error codes sent in API responses.
 *
 * WHY: The frontend can switch on errorCode to show the right message or
 * take action (e.g. redirect to login on TOKEN_EXPIRED). Using string
 * literals that aren't centralized leads to typos and inconsistencies.
 */

export const ErrorCode = {
  // Auth
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  UNAUTHORIZED: 'UNAUTHORIZED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  REFRESH_TOKEN_NOT_FOUND: 'REFRESH_TOKEN_NOT_FOUND',

  // Resources
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  PROJECT_NOT_FOUND: 'PROJECT_NOT_FOUND',
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',

  // Authorization
  FORBIDDEN: 'FORBIDDEN',
  NOT_PROJECT_MEMBER: 'NOT_PROJECT_MEMBER',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',

  // Conflicts
  ALREADY_PROJECT_MEMBER: 'ALREADY_PROJECT_MEMBER',

  // Server
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];
