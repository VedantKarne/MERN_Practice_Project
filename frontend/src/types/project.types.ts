/**
 * types/project.types.ts
 */

import { User } from './auth.types';

export type ProjectStatus = 'active' | 'archived' | 'completed';
export type ProjectRole = 'admin' | 'member';

export interface ProjectMember {
  user: User;
  role: ProjectRole;
  joinedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: User;
  members: ProjectMember[];
  status: ProjectStatus;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  color?: string;
}
