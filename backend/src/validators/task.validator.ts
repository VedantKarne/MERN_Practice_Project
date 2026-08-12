/**
 * validators/task.validator.ts
 */

import { z } from 'zod';

const taskStatusValues = ['todo', 'in_progress', 'in_review', 'done'] as const;
const taskPriorityValues = ['low', 'medium', 'high', 'urgent'] as const;

export const createTaskSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Task title is required' })
      .min(2, 'Title must be at least 2 characters')
      .max(200, 'Title cannot exceed 200 characters')
      .trim(),
    description: z
      .string()
      .max(2000, 'Description cannot exceed 2000 characters')
      .optional(),
    assignee: z.string().optional().nullable(),
    status: z.enum(taskStatusValues).default('todo'),
    priority: z.enum(taskPriorityValues).default('medium'),
    dueDate: z.string().datetime({ offset: true }).optional().nullable(),
    tags: z.array(z.string()).max(10, 'Cannot have more than 10 tags').default([]),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(2, 'Title must be at least 2 characters')
      .max(200, 'Title cannot exceed 200 characters')
      .trim()
      .optional(),
    description: z.string().max(2000, 'Description cannot exceed 2000 characters').optional(),
    assignee: z.string().optional().nullable(),
    status: z.enum(taskStatusValues).optional(),
    priority: z.enum(taskPriorityValues).optional(),
    dueDate: z.string().datetime({ offset: true }).optional().nullable(),
    tags: z.array(z.string()).max(10, 'Cannot have more than 10 tags').optional(),
  }),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];
