/**
 * middleware/notFound.ts
 *
 * Catches any request that doesn't match a registered route and returns
 * a 404 response. Must be placed AFTER all routes.
 */

import { Request, Response } from 'express';
import { HttpStatus } from '../constants/httpStatus';

export function notFound(req: Request, res: Response): void {
  res.status(HttpStatus.NOT_FOUND).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errorCode: 'ROUTE_NOT_FOUND',
  });
}
