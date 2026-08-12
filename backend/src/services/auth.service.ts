/**
 * services/auth.service.ts
 *
 * Business logic for authentication.
 *
 * WHAT LIVES HERE:
 * - Password hashing & comparison
 * - Token creation & storage
 * - Refresh token rotation logic
 *
 * WHAT DOES NOT LIVE HERE:
 * - req/res handling (that's the controller's job)
 * - HTTP status codes (the controller sets those)
 * - Database queries (the repository's job)
 */

import { userRepository } from '../repositories/user.repository';
import { refreshTokenRepository } from '../repositories/refreshToken.repository';
import { hashPassword, comparePassword } from '../lib/bcrypt';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';
import { IUserDocument } from '../models/User';
import { RegisterInput, LoginInput } from '../validators/auth.validator';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: IUserDocument;
  tokens: AuthTokens;
}

function getRefreshTokenExpiry(): Date {
  // 7 days from now
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

async function generateTokens(userId: string, email: string): Promise<AuthTokens> {
  // 1. Sign access token (short-lived)
  const accessToken = signAccessToken({ userId, email });

  // 2. Create a refresh token record in the DB and sign a JWT around its ID
  //    This way we can revoke it by deleting the DB record
  const expiresAt = getRefreshTokenExpiry();

  // We'll store the signed JWT as the token value
  // tokenId is a placeholder; we update after creating the DB record
  const refreshTokenRecord = await refreshTokenRepository.create({
    userId,
    token: 'temp', // temporary, we'll update below
    expiresAt,
  });

  const refreshToken = signRefreshToken({
    userId,
    tokenId: refreshTokenRecord._id.toString(),
  });

  // Update the record with the actual signed token
  await refreshTokenRepository.deleteById(refreshTokenRecord._id.toString());
  await refreshTokenRepository.create({
    userId,
    token: refreshToken,
    expiresAt,
  });

  return { accessToken, refreshToken };
}

// ─── Register ────────────────────────────────────────────────────────────────

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    // 1. Check if email is already taken
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError(
        'An account with this email already exists',
        HttpStatus.CONFLICT,
        ErrorCode.EMAIL_ALREADY_EXISTS
      );
    }

    // 2. Hash the password before storing
    const hashedPassword = await hashPassword(input.password);

    // 3. Create user
    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
    });

    // 4. Generate tokens
    const tokens = await generateTokens(user._id.toString(), user.email);

    return { user, tokens };
  },

  // ─── Login ───────────────────────────────────────────────────────────────

  async login(input: LoginInput): Promise<AuthResult> {
    // 1. Find user by email — must explicitly select password
    const user = await userRepository.findByEmailWithPassword(input.email);
    if (!user) {
      // Use same error message for both "user not found" and "wrong password"
      // This prevents user enumeration attacks
      throw new AppError(
        'Invalid email or password',
        HttpStatus.UNAUTHORIZED,
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    // 2. Compare passwords
    const isMatch = await comparePassword(input.password, user.password);
    if (!isMatch) {
      throw new AppError(
        'Invalid email or password',
        HttpStatus.UNAUTHORIZED,
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    // 3. Generate tokens
    const tokens = await generateTokens(user._id.toString(), user.email);

    return { user, tokens };
  },

  // ─── Refresh ──────────────────────────────────────────────────────────────

  async refresh(incomingRefreshToken: string): Promise<AuthTokens> {
    // 1. Verify the JWT signature and decode payload
    const payload = verifyRefreshToken(incomingRefreshToken);

    // 2. Find the token in the database (verifies it hasn't been revoked)
    const tokenRecord = await refreshTokenRepository.findByToken(incomingRefreshToken);
    if (!tokenRecord) {
      throw new AppError(
        'Refresh token not found or has been revoked',
        HttpStatus.UNAUTHORIZED,
        ErrorCode.REFRESH_TOKEN_NOT_FOUND
      );
    }

    // 3. Delete the old token (rotation: each refresh gets a new token)
    await refreshTokenRepository.deleteByToken(incomingRefreshToken);

    // 4. Issue new tokens
    const user = await userRepository.findById(payload.userId);
    if (!user) {
      throw new AppError('User not found', HttpStatus.UNAUTHORIZED, ErrorCode.USER_NOT_FOUND);
    }

    return generateTokens(user._id.toString(), user.email);
  },

  // ─── Logout ───────────────────────────────────────────────────────────────

  async logout(refreshToken: string): Promise<void> {
    // Delete the refresh token from the database
    // The access token will expire naturally (15 min)
    await refreshTokenRepository.deleteByToken(refreshToken);
  },

  async logoutAll(userId: string): Promise<void> {
    // Revoke all refresh tokens for the user (e.g., "logout everywhere")
    await refreshTokenRepository.deleteAllForUser(userId);
  },
};
