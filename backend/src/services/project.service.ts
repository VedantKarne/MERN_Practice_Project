/**
 * services/project.service.ts
 *
 * Business logic for project management.
 *
 * KEY PATTERNS:
 * - Authorization checks live here (not in controllers or repositories)
 * - The service is the "source of truth" for business rules
 * - e.g. "only admins can delete projects" is enforced here
 */

import { Types } from 'mongoose';
import { projectRepository } from '../repositories/project.repository';
import { taskRepository } from '../repositories/task.repository';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';
import { IProjectDocument } from '../models/Project';
import {
  CreateProjectInput,
  UpdateProjectInput,
  AddMemberInput,
} from '../validators/project.validator';

export const projectService = {
  // ─── Get user's projects ─────────────────────────────────────────────────

  async getUserProjects(userId: string): Promise<IProjectDocument[]> {
    return projectRepository.findByMember(userId);
  },

  // ─── Get single project ───────────────────────────────────────────────────

  async getProject(projectId: string, userId: string): Promise<IProjectDocument> {
    const project = await projectRepository.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', HttpStatus.NOT_FOUND, ErrorCode.PROJECT_NOT_FOUND);
    }

    // Check membership
    const isMember = project.members.some(
      (m) => m.user._id.toString() === userId || m.user.toString() === userId
    );
    if (!isMember) {
      throw new AppError('You are not a member of this project', HttpStatus.FORBIDDEN, ErrorCode.NOT_PROJECT_MEMBER);
    }

    return project;
  },

  // ─── Create project ───────────────────────────────────────────────────────

  async createProject(input: CreateProjectInput, creatorId: string): Promise<IProjectDocument> {
    const project = await projectRepository.create({
      name: input.name,
      description: input.description ?? '',
      owner: creatorId,
      color: input.color,
      // Creator is automatically an admin member
      members: [
        {
          user: new Types.ObjectId(creatorId),
          role: 'admin',
          joinedAt: new Date(),
        },
      ],
    });

    // Re-fetch with populated fields for consistent response shape
    return (await projectRepository.findById(project._id.toString()))!;
  },

  // ─── Update project ───────────────────────────────────────────────────────

  async updateProject(
    projectId: string,
    input: UpdateProjectInput,
    userId: string
  ): Promise<IProjectDocument> {
    const project = await projectRepository.findByIdLean(projectId);
    if (!project) {
      throw new AppError('Project not found', HttpStatus.NOT_FOUND, ErrorCode.PROJECT_NOT_FOUND);
    }

    // Only admins can update project details
    const member = project.members.find((m) => m.user.toString() === userId);
    if (!member || member.role !== 'admin') {
      throw new AppError(
        'Only project admins can update this project',
        HttpStatus.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    const updated = await projectRepository.updateById(projectId, input);
    return updated!;
  },

  // ─── Delete project ───────────────────────────────────────────────────────

  async deleteProject(projectId: string, userId: string): Promise<void> {
    const project = await projectRepository.findByIdLean(projectId);
    if (!project) {
      throw new AppError('Project not found', HttpStatus.NOT_FOUND, ErrorCode.PROJECT_NOT_FOUND);
    }

    // Only the owner can delete the project
    if (project.owner.toString() !== userId) {
      throw new AppError(
        'Only the project owner can delete this project',
        HttpStatus.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    // Also delete all tasks in this project (cascading delete)
    await taskRepository.deleteByProject(projectId);
    await projectRepository.deleteById(projectId);
  },

  // ─── Add member ───────────────────────────────────────────────────────────

  async addMember(
    projectId: string,
    input: AddMemberInput,
    requestingUserId: string
  ): Promise<IProjectDocument> {
    const project = await projectRepository.findByIdLean(projectId);
    if (!project) {
      throw new AppError('Project not found', HttpStatus.NOT_FOUND, ErrorCode.PROJECT_NOT_FOUND);
    }

    // Only admins can add members
    const requester = project.members.find((m) => m.user.toString() === requestingUserId);
    if (!requester || requester.role !== 'admin') {
      throw new AppError(
        'Only project admins can add members',
        HttpStatus.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    // Check target user exists
    const targetUser = await userRepository.findById(input.userId);
    if (!targetUser) {
      throw new AppError('User not found', HttpStatus.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    }

    // Check not already a member
    const alreadyMember = project.members.some((m) => m.user.toString() === input.userId);
    if (alreadyMember) {
      throw new AppError(
        'User is already a member of this project',
        HttpStatus.CONFLICT,
        ErrorCode.ALREADY_PROJECT_MEMBER
      );
    }

    // Add member
    project.members.push({
      user: new Types.ObjectId(input.userId),
      role: input.role,
      joinedAt: new Date(),
    });

    const updated = await projectRepository.updateById(projectId, { members: project.members });
    return updated!;
  },

  // ─── Remove member ────────────────────────────────────────────────────────

  async removeMember(
    projectId: string,
    targetUserId: string,
    requestingUserId: string
  ): Promise<IProjectDocument> {
    const project = await projectRepository.findByIdLean(projectId);
    if (!project) {
      throw new AppError('Project not found', HttpStatus.NOT_FOUND, ErrorCode.PROJECT_NOT_FOUND);
    }

    // Only admins can remove members (or a user can remove themselves)
    const requester = project.members.find((m) => m.user.toString() === requestingUserId);
    if (!requester || (requester.role !== 'admin' && requestingUserId !== targetUserId)) {
      throw new AppError(
        'Only project admins can remove other members',
        HttpStatus.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    // Cannot remove the owner
    if (project.owner.toString() === targetUserId) {
      throw new AppError(
        'Cannot remove the project owner',
        HttpStatus.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    project.members = project.members.filter((m) => m.user.toString() !== targetUserId);
    const updated = await projectRepository.updateById(projectId, { members: project.members });
    return updated!;
  },
};
