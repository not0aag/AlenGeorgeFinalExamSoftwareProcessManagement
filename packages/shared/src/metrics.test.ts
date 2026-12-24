import { describe, expect, it } from 'vitest';
import {
  buildBurndown,
  buildVelocity,
  committedPoints,
  completedPoints,
  completionRate,
  enumerateDays,
  remainingPoints,
} from './metrics.js';
import type { Task, TaskEvent } from './types.js';

function task(partial: Partial<Task> & Pick<Task, 'id' | 'storyPoints' | 'status'>): Task {
  return {
    boardId: 'board',
    sprintId: 'sprint',
    title: partial.id,
    description: '',
    priority: 'medium',
    labels: [],
    order: 0,
    assigneeId: null,
    completedAt: null,
    createdAt: '2026-03-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
    ...partial,
  };
}

describe('metrics', () => {
  const tasks: Task[] = [
    task({ id: 'a', storyPoints: 5, status: 'done' }),
    task({ id: 'b', storyPoints: 3, status: 'in_progress' }),
    task({ id: 'c', storyPoints: 2, status: 'todo' }),
  ];

  it('enumerates inclusive UTC days', () => {
    expect(enumerateDays('2026-03-01T08:00:00.000Z', '2026-03-03T18:00:00.000Z')).toEqual([
      '2026-03-01',
      '2026-03-02',
      '2026-03-03',
    ]);
  });

  it('sums committed, completed, and remaining points', () => {
    expect(committedPoints(tasks)).toBe(10);
    expect(completedPoints(tasks)).toBe(5);
    expect(remainingPoints(tasks)).toBe(5);
    expect(completionRate(tasks)).toBe(50);
    expect(completionRate([])).toBe(0);
  });

  it('builds a burndown that respects completion events', () => {
    const events: TaskEvent[] = [
      {
        id: 'e1',
        taskId: 'a',
        sprintId: 'sprint',
        type: 'status_changed',
        fromStatus: 'in_progress',
        toStatus: 'done',
        points: 5,
        createdAt: '2026-03-02T15:00:00.000Z',
      },
    ];

    const series = buildBurndown(
      { startDate: '2026-03-01T00:00:00.000Z', endDate: '2026-03-03T00:00:00.000Z' },
      tasks,
      events,
      new Date('2026-03-02T12:00:00.000Z'),
    );

    expect(series).toHaveLength(3);
    expect(series[0]?.remaining).toBe(10);
    expect(series[1]?.remaining).toBe(5);
    expect(series[2]?.remaining).toBeNull();
    expect(series[0]?.ideal).toBe(10);
    expect(series[2]?.ideal).toBe(0);
  });

  it('builds velocity for active and completed sprints', () => {
    const velocity = buildVelocity(
      [
        { id: 's1', name: 'Sprint 1', status: 'completed' },
        { id: 's2', name: 'Sprint 2', status: 'active' },
        { id: 's3', name: 'Sprint 3', status: 'planned' },
      ],
      {
        s1: [task({ id: 'd', storyPoints: 8, status: 'done', sprintId: 's1' })],
        s2: tasks,
      },
    );

    expect(velocity).toEqual([
      { sprintId: 's1', sprintName: 'Sprint 1', committed: 8, completed: 8 },
      { sprintId: 's2', sprintName: 'Sprint 2', committed: 10, completed: 5 },
    ]);
  });
});
