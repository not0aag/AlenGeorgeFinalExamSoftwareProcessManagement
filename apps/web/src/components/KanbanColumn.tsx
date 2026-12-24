import { STATUS_LABELS, type Task, type TaskStatus, type User } from '@cadence/shared';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';

export function KanbanColumn({
  status,
  tasks,
  users,
  onOpen,
  onMove,
}: {
  status: TaskStatus;
  tasks: Task[];
  users: User[];
  onOpen: (task: Task) => void;
  onMove: (taskId: string, status: TaskStatus) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABELS[status]}
      className={`flex min-h-[28rem] flex-1 flex-col rounded-3xl border p-3 ${
        isOver
          ? 'border-copper bg-copper/10'
          : 'border-black/10 bg-white/50 dark:border-white/10 dark:bg-white/5'
      }`}
    >
      <header className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">
          {STATUS_LABELS[status]}
        </h2>
        <span className="text-xs text-black/50 dark:text-white/50">{tasks.length}</span>
      </header>
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} users={users} onOpen={onOpen} onMove={onMove} />
          ))}
        </div>
      </SortableContext>
    </section>
  );
}
