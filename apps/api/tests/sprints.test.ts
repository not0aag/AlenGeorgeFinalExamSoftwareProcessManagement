import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, closeTestApp, createTestApp, loginToken } from './helpers.js';

describe('sprints', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;
  let token: string;
  let boardId: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = await loginToken(app);
    const boards = (
      await app.inject({ method: 'GET', url: '/api/boards', headers: authHeader(token) })
    ).json() as Array<{ id: string }>;
    boardId = boards[0]!.id;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('lists sprints for a board', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/boards/${boardId}/sprints`,
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    expect((response.json() as unknown[]).length).toBeGreaterThan(3);
  });

  it('creates and updates a sprint', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/sprints',
      headers: authHeader(token),
      payload: {
        boardId,
        name: 'Sprint 17',
        goal: 'Harden release checks',
        startDate: '2026-04-01T00:00:00.000Z',
        endDate: '2026-04-14T00:00:00.000Z',
        status: 'planned',
      },
    });
    expect(created.statusCode).toBe(201);
    const sprint = created.json() as { id: string };

    const fetched = await app.inject({
      method: 'GET',
      url: `/api/sprints/${sprint.id}`,
      headers: authHeader(token),
    });
    expect(fetched.statusCode).toBe(200);

    const updated = await app.inject({
      method: 'PATCH',
      url: `/api/sprints/${sprint.id}`,
      headers: authHeader(token),
      payload: { goal: 'Ship the release checklist' },
    });
    expect(updated.statusCode).toBe(200);
    expect((updated.json() as { goal: string }).goal).toBe('Ship the release checklist');
  });

  it('rejects an inverted sprint window', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/sprints',
      headers: authHeader(token),
      payload: {
        boardId,
        name: 'Broken sprint',
        goal: '',
        startDate: '2026-04-14T00:00:00.000Z',
        endDate: '2026-04-01T00:00:00.000Z',
      },
    });
    expect(response.statusCode).toBe(400);
  });

  it('returns 404 for a missing sprint', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/sprints/missing',
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(404);
  });
});
