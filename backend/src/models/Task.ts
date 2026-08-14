/**
 * models/Task.ts
 *
 * SCHEMA DECISIONS:
 * - project: reference to Project (tasks belong to a project)
 * - assignee: optional reference to User (a task may be unassigned)
 * - createdBy: reference to User (who created the task)
 * - status/priority: enums
 * - dueDate: optional Date
 * - tags: simple string array (no separate collection needed)
 */

import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { TaskStatus, TaskPriority } from '../interfaces';

export interface ITask {
  title: string;
  description: string;
  project: Types.ObjectId;
  assignee?: Types.ObjectId | null;
  createdBy: Types.ObjectId;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date | null;
  tags: string[];
  aiScore?: number; // AI-computed priority score (0-100), set on task creation
  createdAt: Date;
  updatedAt: Date;
}

export interface ITaskDocument extends ITask, Document {}

export type ITaskModel = Model<ITaskDocument>;

const taskSchema = new Schema<ITaskDocument>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    assignee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'in_review', 'done'] as TaskStatus[],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'] as TaskPriority[],
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    aiScore: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for fetching all tasks in a project (the most common query)
taskSchema.index({ project: 1, status: 1 });
taskSchema.index({ assignee: 1 });

export const Task: ITaskModel = mongoose.model<ITaskDocument>('Task', taskSchema);
