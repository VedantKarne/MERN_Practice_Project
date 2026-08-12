/**
 * app.ts
 *
 * Configures the Express application: middleware stack and routes.
 *
 * INTENTIONALLY SEPARATE FROM server.ts:
 * - app.ts: Express app setup (importable in tests without starting HTTP server)
 * - server.ts: Creates HTTP server, connects DB, starts listening
 *
 * This separation means tests can import `app` and use supertest without
 * actually binding to a port.
 *
 * MIDDLEWARE ORDER MATTERS:
 * 1. Security headers (helmet)
 * 2. CORS
 * 3. Cookie parser
 * 4. Body parsers
 * 5. Request logger
 * 6. Routes
 * 7. 404 handler
 * 8. Error handler (must be last, must have 4 params)
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import apiRouter from './routes/index';

const app = express();

// ─── Security ────────────────────────────────────────────────────────────────

// Helmet sets security-related HTTP response headers
app.use(helmet());

// CORS: allow requests from the React frontend
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true, // Allow cookies to be sent cross-origin
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Parsers ─────────────────────────────────────────────────────────────────

// Parse signed cookies (refresh token lives in a cookie)
app.use(cookieParser(env.COOKIE_SECRET));

// Parse JSON request bodies
app.use(express.json({ limit: '10kb' }));

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ─── Logging ─────────────────────────────────────────────────────────────────

app.use(requestLogger);

// ─── Routes ──────────────────────────────────────────────────────────────────

app.use('/api', apiRouter);

// ─── Error Handling ───────────────────────────────────────────────────────────

// 404 for any unmatched route
app.use(notFound);

// Centralized error handler (must be last, must have 4 params)
app.use(errorHandler);

export default app;
