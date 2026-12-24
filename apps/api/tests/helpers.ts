import { DEMO_CREDENTIALS } from '@cadence/shared';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/db.js';
import { seedDatabase } from '../src/seed.js';

export async function createTestApp() {
  await seedDatabase({ reset: true });
  const app = await buildApp();
  await app.ready();
  return app;
}

export async function loginToken(app: Awaited<ReturnType<typeof createTestApp>>) {
  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/login',
    payload: DEMO_CREDENTIALS,
  });
  const body = response.json() as { token: string };
  return body.token;
}

export async function closeTestApp(app: Awaited<ReturnType<typeof createTestApp>>) {
  await app.close();
  await prisma.$disconnect();
}

export function authHeader(token: string) {
  return { authorization: `Bearer ${token}` };
}
