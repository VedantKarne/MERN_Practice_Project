/**
 * models/Project.ts
 *
 * SCHEMA DECISIONS:
 * - owner: reference to User (the creator, always an admin)
 * - members: embedded array of {user, role, joinedAt}
 *   We embed rather than reference because member lists are always read
 *   together with the project and are small (<100 members typically).
 * - status: enum keeps data consistent
 */

import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { IProjectMember, ProjectRole } from '../interfaces';

export interface IProject {
  name: string;
  description: string;
  owner: Types.ObjectId;
  members: IProjectMember[];
  status: 'active' | 'archived' | 'completed';
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProjectDocument extends IProject, Document {}

export type IProjectModel = Model<IProjectDocument>;

const projectMemberSchema = new Schema<IProjectMember>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'member'] as ProjectRole[],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false } // Sub-documents in arrays get _id by default; disable it
);

const projectSchema = new Schema<IProjectDocument>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [projectMemberSchema],
    status: {
      type: String,
      enum: ['active', 'archived', 'completed'],
      default: 'active',
    },
    // A hex color for project identity in the UI
    color: {
      type: String,
      default: '#6366f1', // Indigo default
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code'],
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

// Index for quickly finding projects a user is a member of
projectSchema.index({ 'members.user': 1 });
projectSchema.index({ owner: 1 });

export const Project: IProjectModel = mongoose.model<IProjectDocument>('Project', projectSchema);
