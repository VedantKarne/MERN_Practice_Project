/**
 * validators/project.validator.ts
 */

import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Project name is required' })
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .trim(),
    description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code')
      .optional(),
  }),
});

export const updateProjectSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .trim()
      .optional(),
    description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
    status: z.enum(['active', 'archived', 'completed']).optional(),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code')
      .optional(),
  }),
});

export const addMemberSchema = z.object({
  body: z.object({
    userId: z.string({ required_error: 'userId is required' }).min(1),
    role: z.enum(['admin', 'member']).default('member'),
  }),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>['body'];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>['body'];
export type AddMemberInput = z.infer<typeof addMemberSchema>['body'];
