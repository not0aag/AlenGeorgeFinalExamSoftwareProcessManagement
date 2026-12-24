import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import Fastify from 'fastify';
import { ZodError } from 'zod';
import { authenticate, getCurrentUser } from './auth.js';
import { env } from './config.js';
import { AppError } from './errors.js';
import { login } from './services/auth-service.js';
import { getBoard, getBoardSnapshot, listBoards } from './services/board-service.js';
import { getBoardVelocity, getSprintMetrics } from './services/metrics-service.js';
import { createSprint, getSprint, listSprints, updateSprint } from './services/sprint-service.js';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  moveTask,
  updateTask,
} from './services/task-service.js';

export async function buildApp() {
  const app = Fastify({
    logger: env.nodeEnv !== 'test',
  });

  await app.register(cors, {
    origin: env.corsOrigin.split(',').map((value) => value.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  await app.register(jwt, {
    secret: env.jwtSecret,
    sign: { expiresIn: env.jwtExpiresIn },
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError || (error instanceof Error && error.name === 'ZodError')) {
      const details = error instanceof ZodError ? error.flatten() : undefined;
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details,
        },
      });
    }
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
    }
    app.log.error(error);
    return reply.status(500).send({
      error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error' },
    });
  });

  app.get('/api/health', async () => ({
    status: 'ok',
    service: 'cadence-api',
    time: new Date().toISOString(),
  }));

  app.post('/api/auth/login', async (request) => {
    const user = await login(request.body);
    const token = await app.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return { token, user };
  });

  app.get('/api/auth/me', { preHandler: authenticate }, async (request) => {
    return getCurrentUser(request);
  });

  app.get('/api/users', { preHandler: authenticate }, async () => {
    const { prisma } = await import('./db.js');
    const { mapUser } = await import('./mappers.js');
    const users = await prisma.user.findMany({ orderBy: { name: 'asc' } });
    return users.map(mapUser);
  });

  app.get('/api/boards', { preHandler: authenticate }, async () => listBoards());

  app.get('/api/boards/:boardId', { preHandler: authenticate }, async (request) => {
    const { boardId } = request.params as { boardId: string };
    return getBoard(boardId);
  });

  app.get('/api/boards/:boardId/snapshot', { preHandler: authenticate }, async (request) => {
    const { boardId } = request.params as { boardId: string };
    return getBoardSnapshot(boardId);
  });

  app.get('/api/boards/:boardId/sprints', { preHandler: authenticate }, async (request) => {
    const { boardId } = request.params as { boardId: string };
    return listSprints(boardId);
  });

  app.get('/api/boards/:boardId/velocity', { preHandler: authenticate }, async (request) => {
    const { boardId } = request.params as { boardId: string };
    return getBoardVelocity(boardId);
  });

  app.post('/api/sprints', { preHandler: authenticate }, async (request, reply) => {
    const sprint = await createSprint(request.body);
    return reply.status(201).send(sprint);
  });

  app.get('/api/sprints/:sprintId', { preHandler: authenticate }, async (request) => {
    const { sprintId } = request.params as { sprintId: string };
    return getSprint(sprintId);
  });

  app.patch('/api/sprints/:sprintId', { preHandler: authenticate }, async (request) => {
    const { sprintId } = request.params as { sprintId: string };
    return updateSprint(sprintId, request.body);
  });

  app.get('/api/sprints/:sprintId/metrics', { preHandler: authenticate }, async (request) => {
    const { sprintId } = request.params as { sprintId: string };
    return getSprintMetrics(sprintId);
  });

  app.get('/api/tasks', { preHandler: authenticate }, async (request) => {
    const query = request.query as { boardId?: string; sprintId?: string };
    return listTasks(query);
  });

  app.post('/api/tasks', { preHandler: authenticate }, async (request, reply) => {
    const task = await createTask(request.body);
    return reply.status(201).send(task);
  });

  app.get('/api/tasks/:taskId', { preHandler: authenticate }, async (request) => {
    const { taskId } = request.params as { taskId: string };
    return getTask(taskId);
  });

  app.patch('/api/tasks/:taskId', { preHandler: authenticate }, async (request) => {
    const { taskId } = request.params as { taskId: string };
    return updateTask(taskId, request.body);
  });

  app.patch('/api/tasks/:taskId/move', { preHandler: authenticate }, async (request) => {
    const { taskId } = request.params as { taskId: string };
    return moveTask(taskId, request.body);
  });

  app.delete('/api/tasks/:taskId', { preHandler: authenticate }, async (request) => {
    const { taskId } = request.params as { taskId: string };
    return deleteTask(taskId);
  });

  return app;
}
