import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'file:./test.db';
process.env.JWT_SECRET = 'test-secret-not-for-production';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.SEED_ON_START = 'false';

execSync('npx prisma db push --skip-generate --accept-data-loss', {
  cwd: resolve(import.meta.dirname, '..'),
  stdio: 'pipe',
  env: process.env,
});
