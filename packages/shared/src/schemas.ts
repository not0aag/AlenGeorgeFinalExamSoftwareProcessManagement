import { z } from 'zod';
import { PRIORITIES, SPRINT_STATUSES, TASK_STATUSES } from './constants.js';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const createSprintSchema = z.object({
  boardId: z.string().min(1),
  name: z.string().min(2).max(80),
  goal: z.string().max(280).default(''),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  status: z.enum(SPRINT_STATUSES).default('planned'),
});

export const updateSprintSchema = createSprintSchema.partial().omit({ boardId: true });

export const createTaskSchema = z.object({
  boardId: z.string().min(1),
  sprintId: z.string().min(1).nullable().optional(),
  title: z.string().min(2).max(140),
  description: z.string().max(4000).default(''),
  status: z.enum(TASK_STATUSES).default('todo'),
  storyPoints: z.number().int().min(0).max(21).default(3),
  priority: z.enum(PRIORITIES).default('medium'),
  labels: z.array(z.string().min(1).max(32)).max(8).default([]),
  assigneeId: z.string().min(1).nullable().optional(),
});

export const updateTaskSchema = createTaskSchema.partial().omit({ boardId: true });

export const moveTaskSchema = z.object({
  status: z.enum(TASK_STATUSES),
  order: z.number().int().min(0).optional(),
  sprintId: z.string().min(1).nullable().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateSprintInput = z.infer<typeof createSprintSchema>;
export type UpdateSprintInput = z.infer<typeof updateSprintSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
