/**
 * middleware/validate.ts
 *
 * Generic Zod validation middleware.
 *
 * HOW IT WORKS:
 * Takes a Zod schema that validates { body, params, query }.
 * Returns an Express middleware that parses and validates the request.
 * If validation fails, it formats Zod errors into a consistent API format
 * and passes them to the error handler.
 *
 * USAGE:
 *   router.post('/register', validate(registerSchema), authController.register);
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { HttpStatus } from '../constants/httpStatus';
import { ErrorCode } from '../constants/errorCodes';

export function validate(schema: ZodSchema) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Replace req fields with validated (and coerced) values
      req.body = parsed.body ?? req.body;
      req.query = parsed.query ?? req.query;
      req.params = parsed.params ?? req.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Format Zod errors into a readable structure
        const errors: Record<string, string[]> = {};
        for (const issue of error.issues) {
          // Remove leading "body." from the path for cleaner output
          const field = issue.path.slice(1).join('.') || issue.path.join('.');
          if (!errors[field]) errors[field] = [];
          errors[field].push(issue.message);
        }

        // Create a special error with field-level details
        const appError = new AppError(
          'Validation failed',
          HttpStatus.UNPROCESSABLE_ENTITY,
          ErrorCode.VALIDATION_ERROR
        );
        // Attach errors to the error object for the error handler to forward
        (appError as AppError & { errors?: Record<string, string[]> }).errors = errors;
        next(appError);
      } else {
        next(error);
      }
    }
  };
}
