import { prisma } from '../db.js';
import { notFound } from '../errors.js';
import { mapBoard, mapSprint, mapTask, mapUser } from '../mappers.js';

export async function listBoards() {
  const boards = await prisma.board.findMany({ orderBy: { createdAt: 'asc' } });
  return boards.map(mapBoard);
}

export async function getBoard(boardId: string) {
  const board = await prisma.board.findUnique({ where: { id: boardId } });
  if (!board) {
    throw notFound('Board');
  }
  return mapBoard(board);
}

export async function getBoardSnapshot(boardId: string) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      sprints: { orderBy: { startDate: 'asc' } },
      tasks: { orderBy: [{ status: 'asc' }, { order: 'asc' }] },
    },
  });
  if (!board) {
    throw notFound('Board');
  }

  const users = await prisma.user.findMany({ orderBy: { name: 'asc' } });

  return {
    board: mapBoard(board),
    sprints: board.sprints.map(mapSprint),
    tasks: board.tasks.map(mapTask),
    users: users.map(mapUser),
  };
}
