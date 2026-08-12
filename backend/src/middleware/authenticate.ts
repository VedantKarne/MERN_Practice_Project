/**
 * middleware/authenticate.ts
 *
 * Verifies the JWT access token on every protected route.
 *
 * HOW IT WORKS:
 * 1. Reads the Authorization header: "Bearer <token>"
 * 2. Strips "Bearer " prefix
 * 3. Verifies signature and expiry using our jwt utility
 * 4. Fetches the user from DB (to ensure user still exists)
 * 5. Attaches user to req.user so controllers can access it
 *
 * WHY FETCH USER FROM DB:
 * The JWT might be valid but the user could have been deleted. Checking the
 * DB on every request ensures req.user is always a live document.
 * In high-traffic systems you'd cache this, but correctness first.
 */

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(
        'No access token provided',
        HttpStatus.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);

    const user = await userRepository.findById(payload.userId);
    if (!user) {
      throw new AppError(
        'User no longer exists',
        HttpStatus.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }

    // Attach to req so downstream middleware and controllers can access it
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
