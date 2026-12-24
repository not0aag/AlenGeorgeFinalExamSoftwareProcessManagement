export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done'] as const;
export const SPRINT_STATUSES = ['planned', 'active', 'completed'] as const;
export const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;
export const USER_ROLES = ['admin', 'member'] as const;

export const STATUS_LABELS: Record<(typeof TASK_STATUSES)[number], string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
};

export const BOARD_COLUMNS = ['todo', 'in_progress', 'review', 'done'] as const;

export const DEMO_CREDENTIALS = {
  email: 'alen@cadence.dev',
  password: 'CadenceDemo!2026',
} as const;
