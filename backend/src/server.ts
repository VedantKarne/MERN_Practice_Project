/**
 * server.ts
 *
 * Application entry point.
 *
 * RESPONSIBILITIES:
 * 1. Import the Express app
 * 2. Connect to the database
 * 3. Start listening on a port
 * 4. Handle graceful shutdown
 *
 * WHY NOT JUST USE app.ts:
 * Tests import app.ts directly — if database connection were in app.ts,
 * every test file would try to connect to MongoDB.
 */

import app from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { logger } from './utils/logger';

async function startServer(): Promise<void> {
  // Connect to MongoDB first
  await connectDatabase();

  // Start the HTTP server
  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 TaskFlow server running on port ${env.PORT} [${env.NODE_ENV}]`);
    logger.info(`📡 API available at http://localhost:${env.PORT}/api`);
    logger.info(`❤️  Health check: http://localhost:${env.PORT}/api/health`);
  });

  // ─── Graceful Shutdown ───────────────────────────────────────────────────

  // Handle termination signals (e.g. Ctrl+C, Docker stop)
  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    server.close(async () => {
      logger.info('HTTP server closed');
      await disconnectDatabase();
      logger.info('Graceful shutdown complete');
      process.exit(0);
    });

    // Force exit after 10 seconds if graceful shutdown fails
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection:', reason);
    // In production, exit — let the process manager restart the app
    if (env.isProduction) {
      process.exit(1);
    }
  });
}

startServer().catch((error) => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});
