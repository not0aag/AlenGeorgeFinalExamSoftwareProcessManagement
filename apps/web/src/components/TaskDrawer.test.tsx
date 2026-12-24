import type { Task, User } from '@cadence/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskDrawer } from './TaskDrawer';

const users: User[] = [{ id: 'u1', email: 'alen@cadence.dev', name: 'Alen George', role: 'admin' }];

const task: Task = {
  id: 't1',
  boardId: 'b1',
  sprintId: 's1',
  title: 'Write ADR',
  description: 'Capture the stack decision.',
  status: 'todo',
  storyPoints: 3,
  priority: 'medium',
  labels: ['docs'],
  order: 0,
  assigneeId: 'u1',
  completedAt: null,
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
};

describe('TaskDrawer', () => {
  it('saves edited task fields', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(async () => undefined);
    render(
      <TaskDrawer
        task={task}
        users={users}
        onClose={() => undefined}
        onSave={onSave}
        onDelete={async () => undefined}
      />,
    );

    const title = screen.getByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Write testing ADR');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith(
      't1',
      expect.objectContaining({ title: 'Write testing ADR' }),
    );
  });
});
