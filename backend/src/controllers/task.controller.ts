/**
 * controllers/task.controller.ts
 */

import { Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants/httpStatus';
import { TaskFilter } from '../repositories/task.repository';
import { aiService } from '../services/ai.service';

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  // Build filter from query params
  const filter: TaskFilter = {
    status: req.query.status as TaskFilter['status'],
    priority: req.query.priority as TaskFilter['priority'],
    assignee: req.query.assignee as string | undefined,
    search: req.query.search as string | undefined,
  };

  const tasks = await taskService.getProjectTasks(
    req.params.projectId,
    req.user!._id.toString(),
    filter
  );

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Tasks retrieved',
    data: { tasks },
  });
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  // Call FastAPI AI service to score this task before saving
  const aiResult = await aiService.classifyTaskPriority(
    req.body.title,
    req.body.description || ''
  );

  // Save the task, including the AI-computed score for frontend heap ranking
  const task = await taskService.createTask(
    req.params.projectId,
    req.body,
    req.user!._id.toString(),
    aiResult.aiScore ?? undefined
  );

  res.status(HttpStatus.CREATED).json({
    success: true,
    message: 'Task created',
    data: { 
      task,
      // Always send the full AI result so frontend can update the heap
      aiScore: aiResult.aiScore ?? null,
      aiPriority: aiResult.priority ?? null,
      aiReasoning: aiResult.reasoning ?? null,
    },
  });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.updateTask(
    req.params.id,
    req.body,
    req.user!._id.toString()
  );

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Task updated',
    data: { task },
  });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  await taskService.deleteTask(req.params.id, req.user!._id.toString());

  res.status(HttpStatus.NO_CONTENT).send();
});
