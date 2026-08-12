/**
 * __tests__/auth.service.test.ts
 *
 * Unit tests for the auth service.
 *
 * WHAT WE'RE TESTING:
 * Business logic in authService — specifically that the right errors are
 * thrown and the right operations happen.
 *
 * HOW WE ISOLATE THE UNIT:
 * We mock the repository and lib functions so tests don't hit MongoDB.
 * This is the key benefit of the repository pattern — it makes services
 * independently testable.
 */

import { authService } from '../services/auth.service';
import { userRepository } from '../repositories/user.repository';
import { refreshTokenRepository } from '../repositories/refreshToken.repository';
import * as bcryptLib from '../lib/bcrypt';
import * as jwtUtils from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { ErrorCode } from '../constants/errorCodes';

// Mock all external dependencies
jest.mock('../repositories/user.repository');
jest.mock('../repositories/refreshToken.repository');
jest.mock('../lib/bcrypt');
jest.mock('../utils/jwt');

const mockUserRepo = userRepository as jest.Mocked<typeof userRepository>;
const mockRefreshTokenRepo = refreshTokenRepository as jest.Mocked<typeof refreshTokenRepository>;
const mockBcrypt = bcryptLib as jest.Mocked<typeof bcryptLib>;
const mockJwt = jwtUtils as jest.Mocked<typeof jwtUtils>;

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── register ─────────────────────────────────────────────────────────────

  describe('register', () => {
    const validInput = {
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    };

    it('should throw EMAIL_ALREADY_EXISTS when email is taken', async () => {
      mockUserRepo.findByEmail.mockResolvedValue({
        email: validInput.email,
      } as never);

      await expect(authService.register(validInput)).rejects.toMatchObject({
        errorCode: ErrorCode.EMAIL_ALREADY_EXISTS,
      });
    });

    it('should hash password and create user on success', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockBcrypt.hashPassword.mockResolvedValue('hashed_pw');
      mockUserRepo.create.mockResolvedValue({
        _id: 'user123',
        email: validInput.email,
        name: validInput.name,
      } as never);
      mockJwt.signAccessToken.mockReturnValue('access_token');
      mockJwt.signRefreshToken.mockReturnValue('refresh_token');
      mockRefreshTokenRepo.create.mockResolvedValue({ _id: 'rt123' } as never);
      mockRefreshTokenRepo.deleteById.mockResolvedValue();

      const result = await authService.register(validInput);

      expect(mockBcrypt.hashPassword).toHaveBeenCalledWith(validInput.password);
      expect(mockUserRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: validInput.email,
          password: 'hashed_pw',
        })
      );
      expect(result.tokens.accessToken).toBeDefined();
    });
  });

  // ─── login ────────────────────────────────────────────────────────────────

  describe('login', () => {
    const validInput = { email: 'jane@example.com', password: 'password123' };

    it('should throw INVALID_CREDENTIALS when user not found', async () => {
      mockUserRepo.findByEmailWithPassword.mockResolvedValue(null);

      await expect(authService.login(validInput)).rejects.toMatchObject({
        errorCode: ErrorCode.INVALID_CREDENTIALS,
      });
    });

    it('should throw INVALID_CREDENTIALS when password does not match', async () => {
      mockUserRepo.findByEmailWithPassword.mockResolvedValue({
        password: 'hashed_pw',
      } as never);
      mockBcrypt.comparePassword.mockResolvedValue(false);

      await expect(authService.login(validInput)).rejects.toMatchObject({
        errorCode: ErrorCode.INVALID_CREDENTIALS,
      });
    });

    it('should return user and tokens on successful login', async () => {
      mockUserRepo.findByEmailWithPassword.mockResolvedValue({
        _id: 'user123',
        email: validInput.email,
        password: 'hashed_pw',
      } as never);
      mockBcrypt.comparePassword.mockResolvedValue(true);
      mockJwt.signAccessToken.mockReturnValue('access_token');
      mockJwt.signRefreshToken.mockReturnValue('refresh_token');
      mockRefreshTokenRepo.create.mockResolvedValue({ _id: 'rt123' } as never);
      mockRefreshTokenRepo.deleteById.mockResolvedValue();

      const result = await authService.login(validInput);

      expect(result.user).toBeDefined();
      expect(result.tokens.accessToken).toBe('access_token');
    });
  });

  // ─── logout ───────────────────────────────────────────────────────────────

  describe('logout', () => {
    it('should call deleteByToken with the provided token', async () => {
      mockRefreshTokenRepo.deleteByToken.mockResolvedValue();

      await authService.logout('some_refresh_token');

      expect(mockRefreshTokenRepo.deleteByToken).toHaveBeenCalledWith('some_refresh_token');
    });
  });
});

// AppError is thrown correctly
describe('AppError', () => {
  it('should be an instance of Error', () => {
    const err = new AppError('test', 400, ErrorCode.VALIDATION_ERROR);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(400);
    expect(err.errorCode).toBe(ErrorCode.VALIDATION_ERROR);
    expect(err.isOperational).toBe(true);
  });
});
