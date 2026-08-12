/**
 * types/api.types.ts
 *
 * TypeScript types for API request/response shapes.
 * These mirror what the backend sends so TypeScript can catch mismatches.
 */

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode: string;
  errors?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
