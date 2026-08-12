/**
 * controllers/project.controller.ts
 */

import { Request, Response } from 'express';
import { projectService } from '../services/project.service';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../constants/httpStatus';

export const getProjects = asyncHandler(async (req: Request, res: Response) => {
  const projects = await projectService.getUserProjects(req.user!._id.toString());

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Projects retrieved',
    data: { projects },
  });
});

export const getProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.getProject(
    req.params.id,
    req.user!._id.toString()
  );

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Project retrieved',
    data: { project },
  });
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.createProject(req.body, req.user!._id.toString());

  res.status(HttpStatus.CREATED).json({
    success: true,
    message: 'Project created',
    data: { project },
  });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.updateProject(
    req.params.id,
    req.body,
    req.user!._id.toString()
  );

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Project updated',
    data: { project },
  });
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  await projectService.deleteProject(req.params.id, req.user!._id.toString());

  res.status(HttpStatus.NO_CONTENT).send();
});

export const addMember = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.addMember(
    req.params.id,
    req.body,
    req.user!._id.toString()
  );

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Member added',
    data: { project },
  });
});

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.removeMember(
    req.params.id,
    req.params.userId,
    req.user!._id.toString()
  );

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Member removed',
    data: { project },
  });
});
