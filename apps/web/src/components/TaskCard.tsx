import {
  STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
  type User,
} from '@cadence/shared';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const priorityTone: Record<Task['priority'], string> = {
  low: 'bg-moss/15 text-moss',
  medium: 'bg-copper/15 text-copper',
  high: 'bg-clay/20 text-clay',
  critical: 'bg-red-700/15 text-red-800 dark:text-red-300',
};

export function TaskCard({
  task,
  users,
  onOpen,
  onMove,
}: {
  task: Task;
  users: User[];
  onOpen: (task: Task) => void;
  onMove: (taskId: string, status: TaskStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status: task.status },
  });
  const assignee = users.find((user) => user.id === task.assigneeId);

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-2xl border border-black/10 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#1d1a17] ${
        isDragging ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        className="w-full text-left"
        onClick={() => onOpen(task)}
        {...attributes}
        {...listeners}
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-snug">{task.title}</h3>
          <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs dark:bg-white/10">
            {task.storyPoints} pt
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${priorityTone[task.priority]}`}
          >
            {task.priority}
          </span>
          {task.labels.map((label) => (
            <span
              key={label}
              className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] dark:bg-white/10"
            >
              {label}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-black/55 dark:text-white/55">
          {assignee?.name ?? 'Unassigned'}
        </p>
      </button>
      <select
        aria-label={`Move ${task.title}`}
        value={task.status}
        onChange={(event) => onMove(task.id, event.target.value as TaskStatus)}
        onPointerDown={(event) => event.stopPropagation()}
        className="mt-2 w-full rounded-lg border border-black/10 bg-white px-2 py-1 text-xs dark:border-white/15 dark:bg-black/30"
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
