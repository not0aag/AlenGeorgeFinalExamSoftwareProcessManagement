import { createSprintSchema, updateSprintSchema } from '@cadence/shared';
import { prisma } from '../db.js';
import { badRequest, notFound } from '../errors.js';
import { mapSprint, mapTask } from '../mappers.js';

export async function listSprints(boardId: string) {
  const board = await prisma.board.findUnique({ where: { id: boardId } });
  if (!board) {
    throw notFound('Board');
  }
  const sprints = await prisma.sprint.findMany({
    where: { boardId },
    orderBy: { startDate: 'asc' },
  });
  return sprints.map(mapSprint);
}

export async function getSprint(sprintId: string) {
  const sprint = await prisma.sprint.findUnique({
    where: { id: sprintId },
    include: { tasks: { orderBy: [{ status: 'asc' }, { order: 'asc' }] } },
  });
  if (!sprint) {
    throw notFound('Sprint');
  }
  return {
    sprint: mapSprint(sprint),
    tasks: sprint.tasks.map(mapTask),
  };
}

export async function createSprint(payload: unknown) {
  const input = createSprintSchema.parse(payload);
  const board = await prisma.board.findUnique({ where: { id: input.boardId } });
  if (!board) {
    throw notFound('Board');
  }
  if (new Date(input.endDate) <= new Date(input.startDate)) {
    throw badRequest('Sprint end date must be after the start date');
  }
  if (input.status === 'active') {
    await prisma.sprint.updateMany({
      where: { boardId: input.boardId, status: 'active' },
      data: { status: 'completed' },
    });
  }
  const sprint = await prisma.sprint.create({
    data: {
      boardId: input.boardId,
      name: input.name,
      goal: input.goal,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      status: input.status,
    },
  });
  return mapSprint(sprint);
}

export async function updateSprint(sprintId: string, payload: unknown) {
  const existing = await prisma.sprint.findUnique({ where: { id: sprintId } });
  if (!existing) {
    throw notFound('Sprint');
  }
  const input = updateSprintSchema.parse(payload);
  const startDate = input.startDate ? new Date(input.startDate) : existing.startDate;
  const endDate = input.endDate ? new Date(input.endDate) : existing.endDate;
  if (endDate <= startDate) {
    throw badRequest('Sprint end date must be after the start date');
  }
  if (input.status === 'active') {
    await prisma.sprint.updateMany({
      where: { boardId: existing.boardId, status: 'active', id: { not: sprintId } },
      data: { status: 'completed' },
    });
  }
  const sprint = await prisma.sprint.update({
    where: { id: sprintId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.goal !== undefined ? { goal: input.goal } : {}),
      ...(input.startDate !== undefined ? { startDate } : {}),
      ...(input.endDate !== undefined ? { endDate } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    },
  });
  return mapSprint(sprint);
}
