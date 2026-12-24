import {
  STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
  type User,
} from '@cadence/shared';
import { useState, type FormEvent } from 'react';

export function TaskDrawer({
  task,
  users,
  onClose,
  onSave,
  onDelete,
}: {
  task: Task | null;
  users: User[];
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}) {
  if (!task) {
    return null;
  }

  return (
    <TaskDrawerForm
      key={task.id}
      task={task}
      users={users}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}

function TaskDrawerForm({
  task,
  users,
  onClose,
  onSave,
  onDelete,
}: {
  task: Task;
  users: User[];
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [storyPoints, setStoryPoints] = useState(task.storyPoints);
  const [assigneeId, setAssigneeId] = useState(task.assigneeId ?? '');
  const [status, setStatus] = useState<TaskStatus>(task.status);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await onSave(task.id, {
      title,
      description,
      storyPoints,
      assigneeId: assigneeId || null,
      status,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex justify-end bg-black/30" role="presentation">
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-drawer-title"
        className="h-full w-full max-w-md overflow-y-auto bg-paper p-6 shadow-2xl dark:bg-[#1a1714]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="task-drawer-title" className="font-display text-2xl">
            Edit task
          </h2>
          <button type="button" onClick={onClose} className="text-sm underline">
            Close
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block text-sm font-medium" htmlFor="task-title">
            Title
          </label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          />
          <label className="block text-sm font-medium" htmlFor="task-description">
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          />
          <label className="block text-sm font-medium" htmlFor="task-points">
            Story points
          </label>
          <input
            id="task-points"
            type="number"
            min={0}
            max={21}
            value={storyPoints}
            onChange={(event) => setStoryPoints(Number(event.target.value))}
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          />
          <label className="block text-sm font-medium" htmlFor="task-status">
            Status
          </label>
          <select
            id="task-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          >
            {TASK_STATUSES.map((item) => (
              <option key={item} value={item}>
                {STATUS_LABELS[item]}
              </option>
            ))}
          </select>
          <label className="block text-sm font-medium" htmlFor="task-assignee">
            Assignee
          </label>
          <select
            id="task-assignee"
            value={assigneeId}
            onChange={(event) => setAssigneeId(event.target.value)}
            className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-ink px-4 py-2 text-paper dark:bg-copper-soft dark:text-ink"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => void onDelete(task.id)}
              className="rounded-xl border border-red-700/30 px-4 py-2 text-red-800 dark:text-red-300"
            >
              Delete
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
