import { createTaskSchema, moveTaskSchema, updateTaskSchema } from '@cadence/shared';
import { prisma } from '../db.js';
import { badRequest, notFound } from '../errors.js';
import { mapTask } from '../mappers.js';

async function nextOrder(boardId: string, status: string, sprintId: string | null) {
  const last = await prisma.task.findFirst({
    where: { boardId, status, sprintId },
    orderBy: { order: 'desc' },
  });
  return (last?.order ?? -1) + 1;
}

async function recordEvent(params: {
  taskId: string;
  sprintId: string | null;
  type: string;
  fromStatus: string | null;
  toStatus: string | null;
  points: number;
  createdAt?: Date;
}) {
  await prisma.taskEvent.create({
    data: {
      taskId: params.taskId,
      sprintId: params.sprintId,
      type: params.type,
      fromStatus: params.fromStatus,
      toStatus: params.toStatus,
      points: params.points,
      ...(params.createdAt ? { createdAt: params.createdAt } : {}),
    },
  });
}

export async function listTasks(filters: { boardId?: string; sprintId?: string }) {
  const tasks = await prisma.task.findMany({
    where: {
      ...(filters.boardId ? { boardId: filters.boardId } : {}),
      ...(filters.sprintId ? { sprintId: filters.sprintId } : {}),
    },
    orderBy: [{ status: 'asc' }, { order: 'asc' }],
  });
  return tasks.map(mapTask);
}

export async function getTask(taskId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw notFound('Task');
  }
  return mapTask(task);
}

export async function createTask(payload: unknown) {
  const input = createTaskSchema.parse(payload);
  const board = await prisma.board.findUnique({ where: { id: input.boardId } });
  if (!board) {
    throw notFound('Board');
  }
  if (input.sprintId) {
    const sprint = await prisma.sprint.findUnique({ where: { id: input.sprintId } });
    if (!sprint || sprint.boardId !== input.boardId) {
      throw badRequest('Sprint does not belong to this board');
    }
  }
  if (input.assigneeId) {
    const user = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!user) {
      throw badRequest('Assignee was not found');
    }
  }

  const sprintId = input.sprintId ?? null;
  const order = await nextOrder(input.boardId, input.status, sprintId);
  const completedAt = input.status === 'done' ? new Date() : null;
  const task = await prisma.task.create({
    data: {
      boardId: input.boardId,
      sprintId,
      title: input.title,
      description: input.description,
      status: input.status,
      storyPoints: input.storyPoints,
      priority: input.priority,
      labels: JSON.stringify(input.labels),
      order,
      assigneeId: input.assigneeId ?? null,
      completedAt,
    },
  });
  await recordEvent({
    taskId: task.id,
    sprintId,
    type: 'created',
    fromStatus: null,
    toStatus: task.status,
    points: task.storyPoints,
  });
  return mapTask(task);
}

export async function updateTask(taskId: string, payload: unknown) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw notFound('Task');
  }
  const input = updateTaskSchema.parse(payload);
  if (input.sprintId) {
    const sprint = await prisma.sprint.findUnique({ where: { id: input.sprintId } });
    if (!sprint || sprint.boardId !== existing.boardId) {
      throw badRequest('Sprint does not belong to this board');
    }
  }
  if (input.assigneeId) {
    const user = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!user) {
      throw badRequest('Assignee was not found');
    }
  }

  const nextStatus = input.status ?? existing.status;
  const completedAt =
    nextStatus === 'done'
      ? (existing.completedAt ?? new Date())
      : nextStatus
        ? null
        : existing.completedAt;

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(input.sprintId !== undefined ? { sprintId: input.sprintId } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.storyPoints !== undefined ? { storyPoints: input.storyPoints } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.labels !== undefined ? { labels: JSON.stringify(input.labels) } : {}),
      ...(input.assigneeId !== undefined ? { assigneeId: input.assigneeId } : {}),
      completedAt,
    },
  });

  if (input.status && input.status !== existing.status) {
    await recordEvent({
      taskId: task.id,
      sprintId: task.sprintId,
      type: 'status_changed',
      fromStatus: existing.status,
      toStatus: task.status,
      points: task.storyPoints,
    });
  }

  return mapTask(task);
}

export async function moveTask(taskId: string, payload: unknown) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw notFound('Task');
  }
  const input = moveTaskSchema.parse(payload);
  const sprintId = input.sprintId === undefined ? existing.sprintId : input.sprintId;
  if (sprintId) {
    const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!sprint || sprint.boardId !== existing.boardId) {
      throw badRequest('Sprint does not belong to this board');
    }
  }

  const order = input.order ?? (await nextOrder(existing.boardId, input.status, sprintId));
  const completedAt = input.status === 'done' ? (existing.completedAt ?? new Date()) : null;

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      status: input.status,
      order,
      sprintId,
      completedAt,
    },
  });

  if (input.status !== existing.status) {
    await recordEvent({
      taskId: task.id,
      sprintId: task.sprintId,
      type: 'status_changed',
      fromStatus: existing.status,
      toStatus: task.status,
      points: task.storyPoints,
    });
  }

  return mapTask(task);
}

export async function deleteTask(taskId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw notFound('Task');
  }
  await prisma.task.delete({ where: { id: taskId } });
  return { id: taskId };
}
