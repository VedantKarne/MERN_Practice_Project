/**
 * utils/asyncHandler.ts
 *
 * WHY THIS EXISTS:
 * Express does not automatically catch errors thrown inside async route
 * handlers. Without this wrapper you need try/catch in every controller,
 * and if you forget one, the server crashes or hangs.
 *
 * This wrapper calls next(error) for you, which forwards the error to the
 * centralized errorHandler middleware.
 *
 * USAGE:
 *   router.get('/example', asyncHandler(async (req, res) => {
 *     const data = await someService(); // if this throws, next(err) is called
 *     res.json(data);
 *   }));
 */

import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void | Response>;

export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    // Execute the async function and catch any rejection
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
