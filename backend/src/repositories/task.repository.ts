/**
 * repositories/task.repository.ts
 */

import { Types } from 'mongoose';
import { Task, ITaskDocument } from '../models/Task';
import { TaskStatus, TaskPriority } from '../interfaces';

export interface TaskFilter {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  search?: string;
}

export const taskRepository = {
  async findById(id: string): Promise<ITaskDocument | null> {
    return Task.findById(id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .exec();
  },

  async findByProject(projectId: string, filter: TaskFilter = {}): Promise<ITaskDocument[]> {
    // Build dynamic query based on optional filters
    const query: Record<string, unknown> = {
      project: new Types.ObjectId(projectId),
    };

    if (filter.status) query.status = filter.status;
    if (filter.priority) query.priority = filter.priority;
    if (filter.assignee) query.assignee = new Types.ObjectId(filter.assignee);

    // Full-text search on title/description using regex
    if (filter.search) {
      query.$or = [
        { title: { $regex: filter.search, $options: 'i' } },
        { description: { $regex: filter.search, $options: 'i' } },
      ];
    }

    return Task.find(query)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 })
      .exec();
  },

  async create(data: {
    title: string;
    description?: string;
    project: string;
    assignee?: string | null;
    createdBy: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: Date | null;
    tags?: string[];
  }): Promise<ITaskDocument> {
    const task = new Task({
      ...data,
      project: new Types.ObjectId(data.project),
      createdBy: new Types.ObjectId(data.createdBy),
      assignee: data.assignee ? new Types.ObjectId(data.assignee) : null,
    });
    return task.save();
  },

  async updateById(
    id: string,
    update: Partial<
      Pick<ITaskDocument, 'title' | 'description' | 'status' | 'priority' | 'assignee' | 'dueDate' | 'tags'>
    >
  ): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .exec();
  },

  async deleteById(id: string): Promise<void> {
    await Task.findByIdAndDelete(id).exec();
  },

  async deleteByProject(projectId: string): Promise<void> {
    await Task.deleteMany({ project: new Types.ObjectId(projectId) }).exec();
  },
};
