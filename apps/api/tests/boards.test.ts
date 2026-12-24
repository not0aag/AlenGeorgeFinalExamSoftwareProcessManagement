import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, closeTestApp, createTestApp, loginToken } from './helpers.js';

describe('boards', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;
  let token: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = await loginToken(app);
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('lists seeded boards', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/boards',
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    const boards = response.json() as Array<{ id: string; name: string }>;
    expect(boards[0]?.name).toBe('Cadence Delivery');
  });

  it('returns a board snapshot with sprints, tasks, and users', async () => {
    const boards = (
      await app.inject({ method: 'GET', url: '/api/boards', headers: authHeader(token) })
    ).json() as Array<{ id: string }>;
    const boardId = boards[0]?.id;
    const response = await app.inject({
      method: 'GET',
      url: `/api/boards/${boardId}/snapshot`,
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    const snapshot = response.json() as {
      sprints: unknown[];
      tasks: unknown[];
      users: unknown[];
    };
    expect(snapshot.sprints.length).toBeGreaterThan(3);
    expect(snapshot.tasks.length).toBeGreaterThan(10);
    expect(snapshot.users.length).toBe(4);
  });

  it('returns 404 for a missing board', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/boards/missing-board',
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(404);
  });

  it('lists users', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/users',
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    expect((response.json() as unknown[]).length).toBe(4);
  });
});
