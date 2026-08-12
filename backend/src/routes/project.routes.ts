/**
 * routes/project.routes.ts
 */

import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} from '../validators/project.validator';

// All project routes require authentication
const router = Router();
router.use(authenticate);

// GET    /api/projects         — list user's projects
// POST   /api/projects         — create a project
router
  .route('/')
  .get(projectController.getProjects)
  .post(validate(createProjectSchema), projectController.createProject);

// GET    /api/projects/:id     — get single project
// PATCH  /api/projects/:id     — update project
// DELETE /api/projects/:id     — delete project
router
  .route('/:id')
  .get(projectController.getProject)
  .patch(validate(updateProjectSchema), projectController.updateProject)
  .delete(projectController.deleteProject);

// POST   /api/projects/:id/members              — add member
// DELETE /api/projects/:id/members/:userId      — remove member
router
  .route('/:id/members')
  .post(validate(addMemberSchema), projectController.addMember);

router
  .route('/:id/members/:userId')
  .delete(projectController.removeMember);

// Nested: tasks for a project — handled in task.routes.ts via mergeParams
import taskRouter from './task.routes';
router.use('/:projectId/tasks', taskRouter);

export default router;
