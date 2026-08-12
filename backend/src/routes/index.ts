/**
 * routes/index.ts
 *
 * The central router that mounts all sub-routers under /api.
 *
 * WHY AN INDEX ROUTER:
 * app.ts stays clean. All route mounting is in one file. Adding a new
 * resource (e.g. /api/comments) means adding one line here.
 */

import { Router } from 'express';
import authRoutes from './auth.routes';
import projectRoutes from './project.routes';
import standaloneTaskRoutes from './standalone-task.routes';
import userRoutes from './user.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', standaloneTaskRoutes);
router.use('/users', userRoutes);

// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow API is running',
    data: {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    },
  });
});

export default router;
