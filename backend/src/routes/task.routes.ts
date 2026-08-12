/**
 * routes/task.routes.ts
 *
 * NOTE: mergeParams: true is required so this router can access
 * :projectId from the parent router (project.routes.ts).
 */

import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { createTaskSchema, updateTaskSchema } from '../validators/task.validator';

// mergeParams allows this router to access parent route params (:projectId)
const router = Router({ mergeParams: true });
router.use(authenticate);

// GET  /api/projects/:projectId/tasks  — get all tasks for a project
// POST /api/projects/:projectId/tasks  — create a task
router
  .route('/')
  .get(taskController.getTasks)
  .post(validate(createTaskSchema), taskController.createTask);

export default router;
