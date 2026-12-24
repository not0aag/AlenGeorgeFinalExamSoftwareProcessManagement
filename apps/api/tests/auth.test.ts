import { DEMO_CREDENTIALS } from '@cadence/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, closeTestApp, createTestApp, loginToken } from './helpers.js';

describe('auth', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('logs in the demo user', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: DEMO_CREDENTIALS,
    });
    expect(response.statusCode).toBe(200);
    const body = response.json() as { token: string; user: { email: string } };
    expect(body.token).toBeTruthy();
    expect(body.user.email).toBe(DEMO_CREDENTIALS.email);
  });

  it('rejects invalid credentials', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: DEMO_CREDENTIALS.email, password: 'wrong-password' },
    });
    expect(response.statusCode).toBe(401);
  });

  it('rejects a malformed login payload', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'not-an-email', password: 'short' },
    });
    expect(response.statusCode).toBe(400);
  });

  it('returns the current user for a valid token', async () => {
    const token = await loginToken(app);
    const response = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: authHeader(token),
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ email: DEMO_CREDENTIALS.email, name: 'Alen George' });
  });

  it('rejects unauthenticated access', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/boards' });
    expect(response.statusCode).toBe(401);
  });
});
