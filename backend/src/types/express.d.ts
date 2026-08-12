/**
 * types/express.d.ts
 *
 * Augments Express's Request type to include our custom `user` property.
 *
 * WHY:
 * The authenticate middleware decodes the JWT and attaches the user data to
 * req.user. Without this declaration file TypeScript doesn't know req.user
 * exists and raises type errors. This is the official TypeScript pattern for
 * extending third-party types.
 */

import { IUserDocument } from '../models/User';

declare global {
  namespace Express {
    interface Request {
      user?: IUserDocument;
    }
  }
}
