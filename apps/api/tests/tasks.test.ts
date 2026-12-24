import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, closeTestApp, createTestApp, loginToken } from './helpers.js';

describe('tasks', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;
  let token: string;
  let boardId: string;
  let sprintId: string;
  let userId: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = await loginToken(app);
    const snapshotBoards = (
      await app.inject({ method: 'GET', url: '/api/boards', headers: authHeader(token) })
    ).json() as Array<{ id: string }>;
    boardId = snapshotBoards[0]!.id;
    const snapshot = (
      await app.inject({
        method: 'GET',
        url: `/api/boards/${boardId}/snapshot`,
        headers: authHeader(token),
      })
    ).json() as {
      sprints: Array<{ id: string; status: string }>;
      users: Array<{ id: string }>;
    };
    sprintId = snapshot.sprints.find((sprint) => sprint.status === 'active')!.id;
    userId = snapshot.users[0]!.id;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('creates, reads, updates, moves, and deletes a task', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: authHeader(token),
      payload: {
        boardId,
        sprintId,
        title: 'Add changelog entry',
        description: 'Document the showcase release.',
        status: 'todo',
        storyPoints: 2,
        priority: 'medium',
        labels: ['docs'],
        assigneeId: userId,
      },
    });
    expect(created.statusCode).toBe(201);
    const task = created.json() as { id: string };

    const listed = await app.inject({
      method: 'GET',
      url: `/api/tasks?boardId=${boardId}&sprintId=${sprintId}`,
      headers: authHeader(token),
    });
    expect(listed.statusCode).toBe(200);

    const fetched = await app.inject({
      method: 'GET',
      url: `/api/tasks/${task.id}`,
      headers: authHeader(token),
    });
    expect(fetched.statusCode).toBe(200);

    const updated = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${task.id}`,
      headers: authHeader(token),
      payload: { title: 'Add release changelog entry', status: 'in_progress' },
    });
    expect(updated.statusCode).toBe(200);
    expect((updated.json() as { status: string }).status).toBe('in_progress');

    const moved = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${task.id}/move`,
      headers: authHeader(token),
      payload: { status: 'done', order: 0 },
    });
    expect(moved.statusCode).toBe(200);
    expect(
      (moved.json() as { status: string; completedAt: string | null }).completedAt,
    ).toBeTruthy();

    const deleted = await app.inject({
      method: 'DELETE',
      url: `/api/tasks/${task.id}`,
      headers: authHeader(token),
    });
    expect(deleted.statusCode).toBe(200);
  });

  it('rejects a task on an unknown board', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: authHeader(token),
      payload: { boardId: 'missing', title: 'Nope' },
    });
    expect(response.statusCode).toBe(404);
  });

  it('returns 404 for a missing task', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/tasks/missing',
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(404);
  });
});
