/**
 * repositories/refreshToken.repository.ts
 */

import { Types } from 'mongoose';
import { RefreshToken, IRefreshTokenDocument } from '../models/RefreshToken';

export const refreshTokenRepository = {
  async create(data: {
    userId: string;
    token: string;
    expiresAt: Date;
  }): Promise<IRefreshTokenDocument> {
    const refreshToken = new RefreshToken({
      user: new Types.ObjectId(data.userId),
      token: data.token,
      expiresAt: data.expiresAt,
    });
    return refreshToken.save();
  },

  async findByToken(token: string): Promise<IRefreshTokenDocument | null> {
    return RefreshToken.findOne({ token }).exec();
  },

  async deleteByToken(token: string): Promise<void> {
    await RefreshToken.deleteOne({ token }).exec();
  },

  async deleteAllForUser(userId: string): Promise<void> {
    await RefreshToken.deleteMany({ user: new Types.ObjectId(userId) }).exec();
  },

  async deleteById(id: string): Promise<void> {
    await RefreshToken.findByIdAndDelete(id).exec();
  },
};
