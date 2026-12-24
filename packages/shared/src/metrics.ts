import type { BurndownPoint, Sprint, Task, TaskEvent, VelocityPoint } from './types.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfUtcDay(iso: string | Date): Date {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function enumerateDays(startIso: string, endIso: string): string[] {
  const start = startOfUtcDay(startIso);
  const end = startOfUtcDay(endIso);
  const days: string[] = [];
  for (let cursor = start; cursor.getTime() <= end.getTime(); cursor = addUtcDays(cursor, 1)) {
    days.push(toDateKey(cursor));
  }
  return days;
}

export function committedPoints(tasks: Task[]): number {
  return tasks.reduce((sum, task) => sum + task.storyPoints, 0);
}

export function completedPoints(tasks: Task[]): number {
  return tasks
    .filter((task) => task.status === 'done')
    .reduce((sum, task) => sum + task.storyPoints, 0);
}

export function remainingPoints(tasks: Task[]): number {
  return committedPoints(tasks) - completedPoints(tasks);
}

function remainingOnDay(tasks: Task[], events: TaskEvent[], dayKey: string): number {
  const endOfDay = new Date(`${dayKey}T23:59:59.999Z`).getTime();
  const doneByTask = new Map<string, boolean>();

  for (const task of tasks) {
    doneByTask.set(task.id, false);
  }

  const relevant = events
    .filter((event) => event.toStatus !== null && new Date(event.createdAt).getTime() <= endOfDay)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  for (const event of relevant) {
    if (!doneByTask.has(event.taskId)) {
      continue;
    }
    doneByTask.set(event.taskId, event.toStatus === 'done');
  }

  return tasks.reduce((sum, task) => {
    const isDone = doneByTask.get(task.id) ?? task.status === 'done';
    return isDone ? sum : sum + task.storyPoints;
  }, 0);
}

export function buildBurndown(
  sprint: Pick<Sprint, 'startDate' | 'endDate'>,
  tasks: Task[],
  events: TaskEvent[],
  today: Date = new Date(),
): BurndownPoint[] {
  const days = enumerateDays(sprint.startDate, sprint.endDate);
  const total = committedPoints(tasks);
  const lastIndex = Math.max(days.length - 1, 1);
  const todayKey = toDateKey(startOfUtcDay(today));

  return days.map((date, index) => {
    const ideal = Number((total - (total * index) / lastIndex).toFixed(2));
    const remaining = date <= todayKey ? remainingOnDay(tasks, events, date) : null;
    return { date, ideal, remaining };
  });
}

export function buildVelocity(
  sprints: Array<Pick<Sprint, 'id' | 'name' | 'status'>>,
  tasksBySprint: Record<string, Task[]>,
): VelocityPoint[] {
  return sprints
    .filter((sprint) => sprint.status === 'completed' || sprint.status === 'active')
    .map((sprint) => {
      const tasks = tasksBySprint[sprint.id] ?? [];
      return {
        sprintId: sprint.id,
        sprintName: sprint.name,
        committed: committedPoints(tasks),
        completed: completedPoints(tasks),
      };
    });
}

export function completionRate(tasks: Task[]): number {
  const total = committedPoints(tasks);
  if (total === 0) {
    return 0;
  }
  return Number(((completedPoints(tasks) / total) * 100).toFixed(1));
}
