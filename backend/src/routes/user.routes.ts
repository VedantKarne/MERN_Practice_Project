/**
 * routes/user.routes.ts
 */

import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { updateProfileSchema, changePasswordSchema } from '../validators/user.validator';

const router = Router();
router.use(authenticate);

// GET   /api/users/profile       — get current user's profile
// PATCH /api/users/profile       — update profile
router
  .route('/profile')
  .get(userController.getProfile)
  .patch(validate(updateProfileSchema), userController.updateProfile);

// PATCH /api/users/password      — change password
router.patch('/password', validate(changePasswordSchema), userController.changePassword);

export default router;
