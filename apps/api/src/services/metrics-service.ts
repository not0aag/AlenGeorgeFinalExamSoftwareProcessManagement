import {
  buildBurndown,
  buildVelocity,
  committedPoints,
  completedPoints,
  remainingPoints,
} from '@cadence/shared';
import { prisma } from '../db.js';
import { notFound } from '../errors.js';
import { mapSprint, mapTask, mapTaskEvent } from '../mappers.js';

export async function getSprintMetrics(sprintId: string) {
  const sprint = await prisma.sprint.findUnique({
    where: { id: sprintId },
    include: { tasks: true },
  });
  if (!sprint) {
    throw notFound('Sprint');
  }
  const events = await prisma.taskEvent.findMany({
    where: { sprintId },
    orderBy: { createdAt: 'asc' },
  });
  const tasks = sprint.tasks.map(mapTask);
  const mappedSprint = mapSprint(sprint);
  return {
    sprintId,
    committedPoints: committedPoints(tasks),
    completedPoints: completedPoints(tasks),
    remainingPoints: remainingPoints(tasks),
    taskCount: tasks.length,
    doneCount: tasks.filter((task) => task.status === 'done').length,
    burndown: buildBurndown(mappedSprint, tasks, events.map(mapTaskEvent)),
  };
}

export async function getBoardVelocity(boardId: string) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      sprints: { orderBy: { startDate: 'asc' } },
      tasks: true,
    },
  });
  if (!board) {
    throw notFound('Board');
  }
  const tasksBySprint: Record<string, ReturnType<typeof mapTask>[]> = {};
  for (const sprint of board.sprints) {
    tasksBySprint[sprint.id] = board.tasks
      .filter((task) => task.sprintId === sprint.id)
      .map(mapTask);
  }
  return buildVelocity(board.sprints.map(mapSprint), tasksBySprint);
}
