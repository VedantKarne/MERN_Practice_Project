/**
 * services/task.service.ts
 */

import { taskRepository, TaskFilter } from '../repositories/task.repository';
import { projectRepository } from '../repositories/project.repository';
import { AppError } from '../utils/AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';
import { ITaskDocument } from '../models/Task';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';

export const taskService = {
  // ─── Get tasks for project ────────────────────────────────────────────────

  async getProjectTasks(
    projectId: string,
    userId: string,
    filter: TaskFilter
  ): Promise<ITaskDocument[]> {
    // Verify project exists and user is a member
    const isMember = await projectRepository.isMember(projectId, userId);
    if (!isMember) {
      throw new AppError(
        'You are not a member of this project',
        HttpStatus.FORBIDDEN,
        ErrorCode.NOT_PROJECT_MEMBER
      );
    }

    return taskRepository.findByProject(projectId, filter);
  },

  // ─── Create task ─────────────────────────────────────────────────────────

  async createTask(
    projectId: string,
    input: CreateTaskInput,
    userId: string,
    aiScore?: number
  ): Promise<ITaskDocument> {
    // Verify project membership
    const isMember = await projectRepository.isMember(projectId, userId);
    if (!isMember) {
      throw new AppError(
        'You are not a member of this project',
        HttpStatus.FORBIDDEN,
        ErrorCode.NOT_PROJECT_MEMBER
      );
    }

    return taskRepository.create({
      title: input.title,
      description: input.description,
      project: projectId,
      assignee: input.assignee,
      createdBy: userId,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      tags: input.tags,
      aiScore: aiScore ?? null,
    });
  },

  // ─── Update task ─────────────────────────────────────────────────────────

  async updateTask(
    taskId: string,
    input: UpdateTaskInput,
    userId: string
  ): Promise<ITaskDocument> {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw new AppError('Task not found', HttpStatus.NOT_FOUND, ErrorCode.TASK_NOT_FOUND);
    }

    // Verify user is a member of the task's project
    const isMember = await projectRepository.isMember(task.project.toString(), userId);
    if (!isMember) {
      throw new AppError(
        'You are not a member of this project',
        HttpStatus.FORBIDDEN,
        ErrorCode.NOT_PROJECT_MEMBER
      );
    }

    const updateData: Parameters<typeof taskRepository.updateById>[1] = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.priority !== undefined) updateData.priority = input.priority;
    if (input.tags !== undefined) updateData.tags = input.tags;
    if (input.dueDate !== undefined) {
      updateData.dueDate = input.dueDate ? new Date(input.dueDate) : null;
    }
    if (input.assignee !== undefined) {
      const { Types } = await import('mongoose');
      updateData.assignee = input.assignee ? new Types.ObjectId(input.assignee) : null;
    }

    const updated = await taskRepository.updateById(taskId, updateData);
    return updated!;
  },

  // ─── Delete task ─────────────────────────────────────────────────────────

  async deleteTask(taskId: string, userId: string): Promise<void> {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw new AppError('Task not found', HttpStatus.NOT_FOUND, ErrorCode.TASK_NOT_FOUND);
    }

    // Only the task creator or a project admin can delete
    const project = await projectRepository.findByIdLean(task.project.toString());
    if (!project) {
      throw new AppError('Project not found', HttpStatus.NOT_FOUND, ErrorCode.PROJECT_NOT_FOUND);
    }

    const member = project.members.find((m) => m.user.toString() === userId);
    const isCreator = task.createdBy.toString() === userId;
    const isAdmin = member?.role === 'admin';

    if (!isCreator && !isAdmin) {
      throw new AppError(
        'You can only delete tasks you created or if you are a project admin',
        HttpStatus.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    await taskRepository.deleteById(taskId);
  },
};
