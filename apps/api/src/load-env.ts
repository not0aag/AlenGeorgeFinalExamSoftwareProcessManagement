import { config as loadEnv } from 'dotenv';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(apiRoot, '..', '..');

function loadEnvFile(path: string): void {
  if (existsSync(path)) {
    loadEnv({ path, quiet: true });
  }
}

export function loadAppEnv(): void {
  loadEnvFile(resolve(process.cwd(), '.env'));
  loadEnvFile(resolve(apiRoot, '.env'));
  loadEnvFile(resolve(repoRoot, '.env'));
  loadEnvFile(resolve(process.cwd(), '.env.example'));
  loadEnvFile(resolve(apiRoot, '.env.example'));
  loadEnvFile(resolve(repoRoot, '.env.example'));

  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'file:./dev.db';
  }
}

loadAppEnv();
