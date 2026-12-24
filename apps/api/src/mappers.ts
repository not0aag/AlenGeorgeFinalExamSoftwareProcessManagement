import type { Board, Sprint, Task, TaskEvent, User } from '@cadence/shared';
import type {
  Board as BoardRecord,
  Sprint as SprintRecord,
  Task as TaskRecord,
  TaskEvent as TaskEventRecord,
  User as UserRecord,
} from '@prisma/client';
import type { Priority, SprintStatus, TaskStatus, UserRole } from '@cadence/shared';

export function mapUser(user: UserRecord): User {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
  };
}

export function mapBoard(board: BoardRecord): Board {
  return {
    id: board.id,
    name: board.name,
    description: board.description,
  };
}

export function mapSprint(sprint: SprintRecord): Sprint {
  return {
    id: sprint.id,
    boardId: sprint.boardId,
    name: sprint.name,
    goal: sprint.goal,
    startDate: sprint.startDate.toISOString(),
    endDate: sprint.endDate.toISOString(),
    status: sprint.status as SprintStatus,
  };
}

export function parseLabels(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function mapTask(task: TaskRecord): Task {
  return {
    id: task.id,
    boardId: task.boardId,
    sprintId: task.sprintId,
    title: task.title,
    description: task.description,
    status: task.status as TaskStatus,
    storyPoints: task.storyPoints,
    priority: task.priority as Priority,
    labels: parseLabels(task.labels),
    order: task.order,
    assigneeId: task.assigneeId,
    completedAt: task.completedAt ? task.completedAt.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function mapTaskEvent(event: TaskEventRecord): TaskEvent {
  return {
    id: event.id,
    taskId: event.taskId,
    sprintId: event.sprintId,
    type: event.type,
    fromStatus: (event.fromStatus as TaskStatus | null) ?? null,
    toStatus: (event.toStatus as TaskStatus | null) ?? null,
    points: event.points,
    createdAt: event.createdAt.toISOString(),
  };
}
