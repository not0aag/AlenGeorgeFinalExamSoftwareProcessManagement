import type { PRIORITIES, SPRINT_STATUSES, TASK_STATUSES, USER_ROLES } from './constants.js';

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type SprintStatus = (typeof SPRINT_STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Board {
  id: string;
  name: string;
  description: string;
}

export interface Sprint {
  id: string;
  boardId: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: SprintStatus;
}

export interface Task {
  id: string;
  boardId: string;
  sprintId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  storyPoints: number;
  priority: Priority;
  labels: string[];
  order: number;
  assigneeId: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskEvent {
  id: string;
  taskId: string;
  sprintId: string | null;
  type: string;
  fromStatus: TaskStatus | null;
  toStatus: TaskStatus | null;
  points: number;
  createdAt: string;
}

export interface BurndownPoint {
  date: string;
  ideal: number;
  remaining: number | null;
}

export interface VelocityPoint {
  sprintId: string;
  sprintName: string;
  committed: number;
  completed: number;
}

export interface SprintMetrics {
  sprintId: string;
  committedPoints: number;
  completedPoints: number;
  remainingPoints: number;
  taskCount: number;
  doneCount: number;
  burndown: BurndownPoint[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
