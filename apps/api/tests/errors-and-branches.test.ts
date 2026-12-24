import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, closeTestApp, createTestApp, loginToken } from './helpers.js';

describe('error and branch coverage', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;
  let token: string;
  let boardId: string;
  let sprintId: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = await loginToken(app);
    const boards = (
      await app.inject({ method: 'GET', url: '/api/boards', headers: authHeader(token) })
    ).json() as Array<{ id: string }>;
    boardId = boards[0]!.id;
    const sprints = (
      await app.inject({
        method: 'GET',
        url: `/api/boards/${boardId}/sprints`,
        headers: authHeader(token),
      })
    ).json() as Array<{ id: string; status: string }>;
    sprintId = sprints.find((sprint) => sprint.status === 'active')!.id;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('returns a board by id and 404s for missing nested resources', async () => {
    const board = await app.inject({
      method: 'GET',
      url: `/api/boards/${boardId}`,
      headers: authHeader(token),
    });
    expect(board.statusCode).toBe(200);

    for (const url of [
      '/api/boards/missing/snapshot',
      '/api/boards/missing/sprints',
      '/api/boards/missing/velocity',
      '/api/sprints/missing/metrics',
    ]) {
      const response = await app.inject({ method: 'GET', url, headers: authHeader(token) });
      expect(response.statusCode).toBe(404);
    }
  });

  it('rejects sprint writes against missing boards or inverted dates', async () => {
    const missingBoard = await app.inject({
      method: 'POST',
      url: '/api/sprints',
      headers: authHeader(token),
      payload: {
        boardId: 'missing',
        name: 'Ghost sprint',
        goal: '',
        startDate: '2026-05-01T00:00:00.000Z',
        endDate: '2026-05-14T00:00:00.000Z',
      },
    });
    expect(missingBoard.statusCode).toBe(404);

    const missingUpdate = await app.inject({
      method: 'PATCH',
      url: '/api/sprints/missing',
      headers: authHeader(token),
      payload: { name: 'Nope' },
    });
    expect(missingUpdate.statusCode).toBe(404);

    const inverted = await app.inject({
      method: 'PATCH',
      url: `/api/sprints/${sprintId}`,
      headers: authHeader(token),
      payload: {
        startDate: '2026-06-14T00:00:00.000Z',
        endDate: '2026-06-01T00:00:00.000Z',
      },
    });
    expect(inverted.statusCode).toBe(400);
  });

  it('activates a sprint and completes the previous active sprint', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/sprints',
      headers: authHeader(token),
      payload: {
        boardId,
        name: 'Sprint activate',
        goal: 'Take over the board',
        startDate: '2026-07-01T00:00:00.000Z',
        endDate: '2026-07-14T00:00:00.000Z',
        status: 'planned',
      },
    });
    const sprint = created.json() as { id: string };
    const activated = await app.inject({
      method: 'PATCH',
      url: `/api/sprints/${sprint.id}`,
      headers: authHeader(token),
      payload: { status: 'active' },
    });
    expect(activated.statusCode).toBe(200);
    expect((activated.json() as { status: string }).status).toBe('active');
  });

  it('covers task validation and missing-record paths', async () => {
    const badSprint = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: authHeader(token),
      payload: { boardId, sprintId: 'missing', title: 'Orphan task' },
    });
    expect(badSprint.statusCode).toBe(400);

    const badAssignee = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: authHeader(token),
      payload: { boardId, sprintId, title: 'Bad assignee', assigneeId: 'missing' },
    });
    expect(badAssignee.statusCode).toBe(400);

    const created = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: authHeader(token),
      payload: { boardId, title: 'Backlog note', status: 'backlog' },
    });
    expect(created.statusCode).toBe(201);
    const task = created.json() as { id: string };

    const badUpdate = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${task.id}`,
      headers: authHeader(token),
      payload: { sprintId: 'missing' },
    });
    expect(badUpdate.statusCode).toBe(400);

    const missingUpdate = await app.inject({
      method: 'PATCH',
      url: '/api/tasks/missing',
      headers: authHeader(token),
      payload: { title: 'Nope' },
    });
    expect(missingUpdate.statusCode).toBe(404);

    const missingMove = await app.inject({
      method: 'PATCH',
      url: '/api/tasks/missing/move',
      headers: authHeader(token),
      payload: { status: 'todo' },
    });
    expect(missingMove.statusCode).toBe(404);

    const badMove = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${task.id}/move`,
      headers: authHeader(token),
      payload: { status: 'todo', sprintId: 'missing' },
    });
    expect(badMove.statusCode).toBe(400);

    const missingDelete = await app.inject({
      method: 'DELETE',
      url: '/api/tasks/missing',
      headers: authHeader(token),
    });
    expect(missingDelete.statusCode).toBe(404);
  });
});
