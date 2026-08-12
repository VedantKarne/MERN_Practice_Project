/**
 * controllers/user.controller.ts
 */

import { Request, Response } from 'express';
import { userService } from '../services/user.service';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants/httpStatus';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getProfile(req.user!._id.toString());

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Profile retrieved',
    data: { user },
  });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.updateProfile(req.user!._id.toString(), req.body);

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Profile updated',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  await userService.changePassword(req.user!._id.toString(), req.body);

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Password changed successfully',
    data: null,
  });
});
