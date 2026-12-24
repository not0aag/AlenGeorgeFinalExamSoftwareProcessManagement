import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, closeTestApp, createTestApp, loginToken } from './helpers.js';

describe('metrics', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;
  let token: string;
  let boardId: string;
  let activeSprintId: string;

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
    activeSprintId = sprints.find((sprint) => sprint.status === 'active')!.id;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('returns burndown metrics for the active sprint', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/sprints/${activeSprintId}/metrics`,
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    const body = response.json() as {
      committedPoints: number;
      burndown: Array<{ date: string; ideal: number }>;
    };
    expect(body.committedPoints).toBeGreaterThan(0);
    expect(body.burndown.length).toBeGreaterThan(5);
  });

  it('returns velocity for the board', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/boards/${boardId}/velocity`,
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    const velocity = response.json() as Array<{ completed: number }>;
    expect(velocity.length).toBeGreaterThan(2);
    expect(velocity[0]?.completed).toBeGreaterThan(0);
  });
});
