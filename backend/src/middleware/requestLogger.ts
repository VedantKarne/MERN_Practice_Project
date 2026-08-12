/**
 * middleware/requestLogger.ts
 *
 * Logs every incoming HTTP request with method, URL, status code, and
 * response time. This is what Morgan does, but shown as custom middleware
 * so you can see how it works.
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  const { method, originalUrl } = req;

  // "finish" fires when the response is sent
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const message = `${method} ${originalUrl} ${status} — ${duration}ms`;

    if (status >= 500) {
      logger.error(message);
    } else if (status >= 400) {
      logger.warn(message);
    } else {
      logger.info(message);
    }
  });

  next();
}
