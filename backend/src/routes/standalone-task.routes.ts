/**
 * routes/standalone-task.routes.ts
 *
 * Standalone task routes for PATCH/DELETE /api/tasks/:id
 * (not nested under a project)
 */

import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { updateTaskSchema } from '../validators/task.validator';

const router = Router();
router.use(authenticate);

// PATCH  /api/tasks/:id
// DELETE /api/tasks/:id
router
  .route('/:id')
  .patch(validate(updateTaskSchema), taskController.updateTask)
  .delete(taskController.deleteTask);

export default router;
