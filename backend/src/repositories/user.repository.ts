/**
 * repositories/user.repository.ts
 *
 * WHY REPOSITORIES:
 * Services contain business logic. Repositories contain database logic.
 * Keeping them separate means:
 * - Services are testable without a real MongoDB (mock the repository)
 * - Changing from Mongoose to Prisma only touches repositories
 * - Query complexity (populate, aggregation) lives in one place
 */

import { User, IUserDocument } from '../models/User';
import { FilterQuery, UpdateQuery } from 'mongoose';

export const userRepository = {
  async findById(id: string): Promise<IUserDocument | null> {
    return User.findById(id).exec();
  },

  async findByIdWithPassword(id: string): Promise<IUserDocument | null> {
    // We need select('+password') because password has select:false in schema
    return User.findById(id).select('+password').exec();
  },

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return User.findOne({ email: email.toLowerCase() }).exec();
  },

  async findByEmailWithPassword(email: string): Promise<IUserDocument | null> {
    return User.findOne({ email: email.toLowerCase() }).select('+password').exec();
  },

  async create(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<IUserDocument> {
    const user = new User(data);
    return user.save();
  },

  async updateById(
    id: string,
    update: UpdateQuery<IUserDocument>
  ): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(id, update, {
      new: true, // Return the updated document, not the old one
      runValidators: true,
    }).exec();
  },

  async existsByEmail(email: string): Promise<boolean> {
    const count = await User.countDocuments({ email: email.toLowerCase() });
    return count > 0;
  },

  async findMany(filter: FilterQuery<IUserDocument> = {}): Promise<IUserDocument[]> {
    return User.find(filter).exec();
  },
};
