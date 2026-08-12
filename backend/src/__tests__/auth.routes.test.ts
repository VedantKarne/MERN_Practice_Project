/**
 * __tests__/auth.routes.test.ts
 *
 * Integration tests for auth API routes.
 *
 * WHAT WE'RE TESTING:
 * The full request/response cycle through Express middleware → controller →
 * service → (mocked) repository → response.
 *
 * WHY SUPERTEST:
 * Supertest lets you make HTTP requests against your Express app without
 * starting a real server. It simulates the full middleware pipeline.
 *
 * NOTE: We mock the database so tests don't need MongoDB running.
 */

import request from 'supertest';
import app from '../app';
import { userRepository } from '../repositories/user.repository';
import { refreshTokenRepository } from '../repositories/refreshToken.repository';
import * as bcryptLib from '../lib/bcrypt';

jest.mock('../repositories/user.repository');
jest.mock('../repositories/refreshToken.repository');
jest.mock('../lib/bcrypt');
jest.mock('../config/database'); // Prevent actual DB connection

const mockUserRepo = userRepository as jest.Mocked<typeof userRepository>;
const mockRefreshTokenRepo = refreshTokenRepository as jest.Mocked<typeof refreshTokenRepository>;
const mockBcrypt = bcryptLib as jest.Mocked<typeof bcryptLib>;

describe('Auth Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── POST /api/auth/register ─────────────────────────────────────────────

  describe('POST /api/auth/register', () => {
    const validBody = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should return 201 with user and accessToken on success', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockBcrypt.hashPassword.mockResolvedValue('hashed');
      mockUserRepo.create.mockResolvedValue({
        _id: 'uid1',
        name: validBody.name,
        email: validBody.email,
        toJSON: () => ({ _id: 'uid1', name: validBody.name, email: validBody.email }),
      } as never);
      mockRefreshTokenRepo.create.mockResolvedValue({ _id: 'rt1' } as never);
      mockRefreshTokenRepo.deleteById.mockResolvedValue();

      const res = await request(app).post('/api/auth/register').send(validBody);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should return 422 when required fields are missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com' }); // missing name and password

      expect(res.status).toBe(422);
      expect(res.body.errorCode).toBe('VALIDATION_ERROR');
      expect(res.body.errors).toBeDefined();
    });

    it('should return 422 for invalid email format', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test',
        email: 'not-an-email',
        password: 'password123',
      });

      expect(res.status).toBe(422);
    });

    it('should return 409 when email already exists', async () => {
      mockUserRepo.findByEmail.mockResolvedValue({ email: validBody.email } as never);

      const res = await request(app).post('/api/auth/register').send(validBody);

      expect(res.status).toBe(409);
      expect(res.body.errorCode).toBe('EMAIL_ALREADY_EXISTS');
    });
  });

  // ─── POST /api/auth/login ────────────────────────────────────────────────

  describe('POST /api/auth/login', () => {
    it('should return 200 with accessToken on valid credentials', async () => {
      mockUserRepo.findByEmailWithPassword.mockResolvedValue({
        _id: 'uid1',
        email: 'test@example.com',
        password: 'hashed',
        toJSON: () => ({ _id: 'uid1', email: 'test@example.com' }),
      } as never);
      mockBcrypt.comparePassword.mockResolvedValue(true);
      mockRefreshTokenRepo.create.mockResolvedValue({ _id: 'rt1' } as never);
      mockRefreshTokenRepo.deleteById.mockResolvedValue();

      const res = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should return 401 for wrong credentials', async () => {
      mockUserRepo.findByEmailWithPassword.mockResolvedValue(null);

      const res = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe('INVALID_CREDENTIALS');
    });
  });

  // ─── GET /api/auth/me ────────────────────────────────────────────────────

  describe('GET /api/auth/me', () => {
    it('should return 401 without Authorization header', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
    });

    it('should return 401 with invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid_token');

      expect(res.status).toBe(401);
    });
  });
});
