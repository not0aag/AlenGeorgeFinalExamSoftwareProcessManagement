import { TASK_STATUSES, type Task, type TaskStatus } from '@cadence/shared';
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useMemo, useState, type FormEvent } from 'react';
import { api } from '../api';
import { KanbanColumn } from '../components/KanbanColumn';
import { TaskDrawer } from '../components/TaskDrawer';
import { useWorkspace } from '../hooks/useWorkspace';

export function BoardPage() {
  const {
    token,
    snapshot,
    loading,
    error,
    sprintId,
    setSprintId,
    activeSprint,
    sprintTasks,
    reload,
  } = useWorkspace();
  const [selected, setSelected] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const visibleTasks = useMemo(() => {
    if (assigneeFilter === 'all') {
      return sprintTasks;
    }
    return sprintTasks.filter((task) => task.assigneeId === assigneeFilter);
  }, [assigneeFilter, sprintTasks]);

  async function onDragEnd(event: DragEndEvent) {
    if (!token || !event.over) {
      return;
    }
    const taskId = String(event.active.id);
    const overId = String(event.over.id);
    const overTask = sprintTasks.find((task) => task.id === overId);
    const nextStatus = (TASK_STATUSES as readonly string[]).includes(overId)
      ? (overId as TaskStatus)
      : overTask?.status;
    if (!nextStatus) {
      return;
    }
    await api.moveTask(token, taskId, nextStatus);
    await reload();
  }

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (!token || !snapshot || !sprintId || title.trim().length < 2) {
      return;
    }
    await api.createTask(token, {
      boardId: snapshot.board.id,
      sprintId,
      title: title.trim(),
      status: 'todo',
    });
    setTitle('');
    await reload();
  }

  if (loading) {
    return <p>Loading board…</p>;
  }
  if (error || !snapshot) {
    return <p role="alert">{error ?? 'Board unavailable'}</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-copper">{snapshot.board.name}</p>
          <h1 className="font-display text-4xl">{activeSprint?.name ?? 'Sprint board'}</h1>
          <p className="mt-1 max-w-2xl text-black/65 dark:text-white/65">{activeSprint?.goal}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="sprint-select">
            Sprint
          </label>
          <select
            id="sprint-select"
            value={sprintId ?? ''}
            onChange={(event) => setSprintId(event.target.value)}
            className="rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          >
            {snapshot.sprints.map((sprint) => (
              <option key={sprint.id} value={sprint.id}>
                {sprint.name} · {sprint.status}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="assignee-filter">
            Filter by assignee
          </label>
          <select
            id="assignee-filter"
            value={assigneeFilter}
            onChange={(event) => setAssigneeFilter(event.target.value)}
            className="rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
          >
            <option value="all">Everyone</option>
            {snapshot.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <form onSubmit={onCreate} className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="new-task">
          New task title
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a task to this sprint"
          className="flex-1 rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
        />
        <button type="submit" className="rounded-xl bg-copper px-4 py-2 font-semibold text-white">
          Add task
        </button>
      </form>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={(event) => void onDragEnd(event)}
      >
        <div className="grid gap-3 pb-4 md:grid-cols-2 xl:grid-cols-5">
          {TASK_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={visibleTasks.filter((task) => task.status === status)}
              users={snapshot.users}
              onOpen={setSelected}
              onMove={(taskId, status) => {
                if (!token) {
                  return;
                }
                void api
                  .moveTask(token, taskId, status)
                  .then(reload)
                  .catch((err: unknown) => {
                    console.error(err);
                  });
              }}
            />
          ))}
        </div>
      </DndContext>

      <TaskDrawer
        task={selected}
        users={snapshot.users}
        onClose={() => setSelected(null)}
        onSave={async (taskId, patch) => {
          if (!token) {
            return;
          }
          await api.updateTask(token, taskId, patch);
          await reload();
        }}
        onDelete={async (taskId) => {
          if (!token) {
            return;
          }
          await api.deleteTask(token, taskId);
          setSelected(null);
          await reload();
        }}
      />
    </div>
  );
}
