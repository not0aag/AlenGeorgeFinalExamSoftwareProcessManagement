import { afterEach, describe, expect, it } from 'vitest';
import { loadAppEnv } from '../src/load-env.js';

describe('loadAppEnv', () => {
  const originalDatabaseUrl = process.env.DATABASE_URL;
  const originalJwtSecret = process.env.JWT_SECRET;

  afterEach(() => {
    process.env.DATABASE_URL = originalDatabaseUrl;
    process.env.JWT_SECRET = originalJwtSecret;
  });

  it('keeps an existing DATABASE_URL', () => {
    process.env.DATABASE_URL = 'file:./already-set.db';
    loadAppEnv();
    expect(process.env.DATABASE_URL).toBe('file:./already-set.db');
  });

  it('falls back to a local SQLite URL when DATABASE_URL is absent', () => {
    delete process.env.DATABASE_URL;
    loadAppEnv();
    expect(process.env.DATABASE_URL).toMatch(/^file:/);
  });

  it('does not override an existing JWT secret', () => {
    process.env.JWT_SECRET = 'already-set-secret';
    loadAppEnv();
    expect(process.env.JWT_SECRET).toBe('already-set-secret');
  });
});
