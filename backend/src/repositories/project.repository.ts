/**
 * repositories/project.repository.ts
 */

import { Types } from 'mongoose';
import { Project, IProjectDocument } from '../models/Project';
import { IProjectMember } from '../interfaces';

export const projectRepository = {
  async findById(id: string): Promise<IProjectDocument | null> {
    return Project.findById(id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .exec();
  },

  async findByIdLean(id: string): Promise<IProjectDocument | null> {
    return Project.findById(id).exec();
  },

  async findByMember(userId: string): Promise<IProjectDocument[]> {
    // Find all projects where this user appears in the members array
    return Project.find({ 'members.user': new Types.ObjectId(userId) })
      .populate('owner', 'name email avatar')
      .sort({ updatedAt: -1 })
      .exec();
  },

  async create(data: {
    name: string;
    description: string;
    owner: string;
    members: IProjectMember[];
    color?: string;
  }): Promise<IProjectDocument> {
    const project = new Project({
      ...data,
      owner: new Types.ObjectId(data.owner),
    });
    return project.save();
  },

  async updateById(
    id: string,
    update: Partial<Pick<IProjectDocument, 'name' | 'description' | 'status' | 'color' | 'members'>>
  ): Promise<IProjectDocument | null> {
    return Project.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .exec();
  },

  async deleteById(id: string): Promise<void> {
    await Project.findByIdAndDelete(id).exec();
  },

  async isMember(projectId: string, userId: string): Promise<boolean> {
    const project = await Project.findOne({
      _id: projectId,
      'members.user': new Types.ObjectId(userId),
    })
      .lean()
      .exec();
    return project !== null;
  },
};
