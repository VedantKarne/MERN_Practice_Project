/**
 * interfaces/index.ts
 *
 * Shared interfaces used across layers.
 * Models, services, and controllers import from here to stay consistent.
 */

import { Types } from 'mongoose';

// ─── Project Member ──────────────────────────────────────────────────────────

export type ProjectRole = 'admin' | 'member';

export interface IProjectMember {
  user: Types.ObjectId;
  role: ProjectRole;
  joinedAt: Date;
}

// ─── API Response shape ──────────────────────────────────────────────────────

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode: string;
  errors?: Record<string, string[]>; // field-level validation errors
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Task Enums ──────────────────────────────────────────────────────────────

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
