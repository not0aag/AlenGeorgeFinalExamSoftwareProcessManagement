import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../src/auth.js';
import { AppError, badRequest, notFound, unauthorized } from '../src/errors.js';
import { parseLabels } from '../src/mappers.js';

describe('unit helpers', () => {
  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('CadenceDemo!2026');
    expect(await verifyPassword('CadenceDemo!2026', hash)).toBe(true);
    expect(await verifyPassword('nope-nope', hash)).toBe(false);
  });

  it('constructs typed application errors', () => {
    expect(notFound('Board')).toBeInstanceOf(AppError);
    expect(unauthorized().statusCode).toBe(401);
    expect(badRequest('bad', { field: 'title' }).details).toEqual({ field: 'title' });
  });

  it('parses task labels safely', () => {
    expect(parseLabels('["ui","api"]')).toEqual(['ui', 'api']);
    expect(parseLabels('not-json')).toEqual([]);
    expect(parseLabels('{"a":1}')).toEqual([]);
  });
});
