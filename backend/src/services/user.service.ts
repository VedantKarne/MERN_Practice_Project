/**
 * services/user.service.ts
 */

import { userRepository } from '../repositories/user.repository';
import { hashPassword, comparePassword } from '../lib/bcrypt';
import { AppError } from '../utils/AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';
import { IUserDocument } from '../models/User';
import { UpdateProfileInput, ChangePasswordInput } from '../validators/user.validator';

export const userService = {
  async getProfile(userId: string): Promise<IUserDocument> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', HttpStatus.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    }
    return user;
  },

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<IUserDocument> {
    const updated = await userRepository.updateById(userId, input);
    if (!updated) {
      throw new AppError('User not found', HttpStatus.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    }
    return updated;
  },

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    // Must select password explicitly (select:false in schema)
    const user = await userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new AppError('User not found', HttpStatus.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    }

    // Verify current password
    const isMatch = await comparePassword(input.currentPassword, user.password);
    if (!isMatch) {
      throw new AppError(
        'Current password is incorrect',
        HttpStatus.BAD_REQUEST,
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    const hashedNewPassword = await hashPassword(input.newPassword);
    await userRepository.updateById(userId, { password: hashedNewPassword });
  },
};
