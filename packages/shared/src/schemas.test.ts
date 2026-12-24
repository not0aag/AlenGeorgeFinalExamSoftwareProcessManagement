import { describe, expect, it } from 'vitest';
import { createTaskSchema, loginSchema, moveTaskSchema } from './schemas.js';

describe('schemas', () => {
  it('accepts a valid login payload', () => {
    const parsed = loginSchema.parse({
      email: 'alen@cadence.dev',
      password: 'CadenceDemo!2026',
    });
    expect(parsed.email).toBe('alen@cadence.dev');
  });

  it('rejects a short password', () => {
    const result = loginSchema.safeParse({ email: 'alen@cadence.dev', password: 'short' });
    expect(result.success).toBe(false);
  });

  it('applies task defaults', () => {
    const parsed = createTaskSchema.parse({
      boardId: 'board-1',
      title: 'Write ADR',
    });
    expect(parsed.status).toBe('todo');
    expect(parsed.storyPoints).toBe(3);
    expect(parsed.labels).toEqual([]);
  });

  it('validates a move payload', () => {
    expect(moveTaskSchema.parse({ status: 'review', order: 2 }).status).toBe('review');
    expect(moveTaskSchema.safeParse({ status: 'shipped' }).success).toBe(false);
  });
});
