import { DEMO_CREDENTIALS } from '@cadence/shared';
import { hashPassword } from './auth.js';
import { prisma } from './db.js';

function daysFromNow(days: number, hour = 9): Date {
  const date = new Date();
  date.setUTCHours(hour, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

function isoDaysAgo(days: number, hour = 15): Date {
  return daysFromNow(-days, hour);
}

interface SeedTask {
  title: string;
  description: string;
  status: string;
  storyPoints: number;
  priority: string;
  labels: string[];
  assigneeEmail: string;
  completedDaysAgo?: number | undefined;
  createdDaysAgo: number;
}

export async function seedDatabase(options: { reset?: boolean } = { reset: true }) {
  const existing = await prisma.user.count();
  if (!options.reset && existing > 0) {
    return;
  }

  await prisma.taskEvent.deleteMany();
  await prisma.task.deleteMany();
  await prisma.sprint.deleteMany();
  await prisma.board.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hashPassword(DEMO_CREDENTIALS.password);
  const users = await Promise.all(
    [
      { email: DEMO_CREDENTIALS.email, name: 'Alen George', role: 'admin' },
      { email: 'maya.chen@cadence.dev', name: 'Maya Chen', role: 'member' },
      { email: 'jordan.hale@cadence.dev', name: 'Jordan Hale', role: 'member' },
      { email: 'priya.shah@cadence.dev', name: 'Priya Shah', role: 'member' },
    ].map((user) =>
      prisma.user.create({
        data: { ...user, passwordHash },
      }),
    ),
  );
  const userByEmail = Object.fromEntries(users.map((user) => [user.email, user]));

  const board = await prisma.board.create({
    data: {
      name: 'Cadence Delivery',
      description: 'Cross-functional board for the Cadence sprint platform.',
    },
  });

  const sprintDefs = [
    {
      name: 'Sprint 12',
      goal: 'Stabilize authentication and the first kanban slice.',
      start: -42,
      end: -29,
      status: 'completed',
      tasks: [
        seedTask('Ship JWT login', 'done', 5, 'high', ['auth'], 'alen@cadence.dev', 32, 41),
        seedTask(
          'Create board snapshot API',
          'done',
          8,
          'high',
          ['api'],
          'maya.chen@cadence.dev',
          31,
          41,
        ),
        seedTask(
          'Seed demo workspace',
          'done',
          3,
          'medium',
          ['dx'],
          'jordan.hale@cadence.dev',
          30,
          40,
        ),
        seedTask(
          'Document branching policy',
          'done',
          2,
          'low',
          ['process'],
          'priya.shah@cadence.dev',
          30,
          39,
        ),
        seedTask(
          'Harden CORS defaults',
          'done',
          3,
          'medium',
          ['security'],
          'alen@cadence.dev',
          29,
          38,
        ),
      ],
    },
    {
      name: 'Sprint 13',
      goal: 'Make sprint planning and task movement reliable.',
      start: -28,
      end: -15,
      status: 'completed',
      tasks: [
        seedTask(
          'Drag-and-drop column moves',
          'done',
          8,
          'critical',
          ['ui'],
          'maya.chen@cadence.dev',
          18,
          27,
        ),
        seedTask(
          'Sprint create and activate',
          'done',
          5,
          'high',
          ['api'],
          'alen@cadence.dev',
          17,
          27,
        ),
        seedTask('Assignee picker', 'done', 3, 'medium', ['ui'], 'priya.shah@cadence.dev', 16, 26),
        seedTask(
          'Task event history',
          'done',
          5,
          'high',
          ['metrics'],
          'jordan.hale@cadence.dev',
          16,
          26,
        ),
        seedTask(
          'Keyboard board navigation',
          'done',
          3,
          'medium',
          ['a11y'],
          'maya.chen@cadence.dev',
          15,
          25,
        ),
        seedTask(
          'Risk register draft',
          'done',
          2,
          'low',
          ['process'],
          'priya.shah@cadence.dev',
          15,
          24,
        ),
      ],
    },
    {
      name: 'Sprint 14',
      goal: 'Expose delivery health through burndown and velocity.',
      start: -14,
      end: -1,
      status: 'completed',
      tasks: [
        seedTask(
          'Burndown series calculator',
          'done',
          8,
          'critical',
          ['metrics'],
          'jordan.hale@cadence.dev',
          4,
          13,
        ),
        seedTask('Velocity chart', 'done', 5, 'high', ['ui'], 'maya.chen@cadence.dev', 3, 13),
        seedTask(
          'Insights empty states',
          'done',
          3,
          'medium',
          ['ui'],
          'priya.shah@cadence.dev',
          3,
          12,
        ),
        seedTask('Coverage gate in CI', 'done', 3, 'high', ['quality'], 'alen@cadence.dev', 2, 12),
        seedTask(
          'Playwright happy path',
          'done',
          5,
          'high',
          ['e2e'],
          'jordan.hale@cadence.dev',
          2,
          11,
        ),
        seedTask(
          'Retrospective notes template',
          'done',
          2,
          'low',
          ['process'],
          'priya.shah@cadence.dev',
          1,
          10,
        ),
      ],
    },
    {
      name: 'Sprint 15',
      goal: 'Polish the board for daily stand-up and release readiness.',
      start: -6,
      end: 7,
      status: 'active',
      tasks: [
        seedTask(
          'Dark mode contrast pass',
          'done',
          3,
          'medium',
          ['ui'],
          'maya.chen@cadence.dev',
          2,
          6,
        ),
        seedTask(
          'Release workflow dry run',
          'done',
          5,
          'high',
          ['devops'],
          'alen@cadence.dev',
          1,
          6,
        ),
        seedTask(
          'Task drawer editing',
          'review',
          5,
          'high',
          ['ui'],
          'priya.shah@cadence.dev',
          undefined,
          5,
        ),
        seedTask(
          'API error envelope docs',
          'review',
          2,
          'low',
          ['docs'],
          'jordan.hale@cadence.dev',
          undefined,
          5,
        ),
        seedTask(
          'Filter board by assignee',
          'in_progress',
          5,
          'high',
          ['ui'],
          'maya.chen@cadence.dev',
          undefined,
          4,
        ),
        seedTask(
          'Docker compose healthchecks',
          'in_progress',
          3,
          'medium',
          ['devops'],
          'alen@cadence.dev',
          undefined,
          4,
        ),
        seedTask(
          'Definition of Done checklist',
          'todo',
          2,
          'medium',
          ['process'],
          'priya.shah@cadence.dev',
          undefined,
          3,
        ),
        seedTask(
          'Sprint goal banner',
          'todo',
          3,
          'low',
          ['ui'],
          'jordan.hale@cadence.dev',
          undefined,
          3,
        ),
        seedTask(
          'Audit log export',
          'backlog',
          8,
          'medium',
          ['api'],
          'alen@cadence.dev',
          undefined,
          2,
        ),
        seedTask(
          'Mobile column snap',
          'todo',
          5,
          'medium',
          ['ui'],
          'maya.chen@cadence.dev',
          undefined,
          2,
        ),
      ],
    },
    {
      name: 'Sprint 16',
      goal: 'Prepare the first tagged release and operator runbook.',
      start: 8,
      end: 21,
      status: 'planned',
      tasks: [
        seedTask(
          'Release notes automation',
          'backlog',
          3,
          'medium',
          ['devops'],
          'alen@cadence.dev',
          undefined,
          1,
        ),
        seedTask(
          'Operator runbook',
          'backlog',
          5,
          'high',
          ['docs'],
          'priya.shah@cadence.dev',
          undefined,
          1,
        ),
        seedTask(
          'Postgres production profile',
          'backlog',
          8,
          'high',
          ['api'],
          'jordan.hale@cadence.dev',
          undefined,
          1,
        ),
      ],
    },
  ];

  for (const def of sprintDefs) {
    const sprint = await prisma.sprint.create({
      data: {
        boardId: board.id,
        name: def.name,
        goal: def.goal,
        startDate: daysFromNow(def.start, 0),
        endDate: daysFromNow(def.end, 23),
        status: def.status,
      },
    });

    let order = 0;
    for (const item of def.tasks) {
      const createdAt = isoDaysAgo(item.createdDaysAgo, 10);
      const completedAt =
        item.status === 'done' && item.completedDaysAgo !== undefined
          ? isoDaysAgo(item.completedDaysAgo, 16)
          : null;
      const assignee = userByEmail[item.assigneeEmail];
      const task = await prisma.task.create({
        data: {
          boardId: board.id,
          sprintId: sprint.id,
          title: item.title,
          description: item.description,
          status: item.status,
          storyPoints: item.storyPoints,
          priority: item.priority,
          labels: JSON.stringify(item.labels),
          order: order++,
          assigneeId: assignee?.id ?? null,
          completedAt,
          createdAt,
          updatedAt: completedAt ?? createdAt,
        },
      });

      await prisma.taskEvent.create({
        data: {
          taskId: task.id,
          sprintId: sprint.id,
          type: 'created',
          fromStatus: null,
          toStatus: item.status === 'done' ? 'todo' : item.status,
          points: item.storyPoints,
          createdAt,
        },
      });

      if (item.status === 'done' && completedAt) {
        await prisma.taskEvent.create({
          data: {
            taskId: task.id,
            sprintId: sprint.id,
            type: 'status_changed',
            fromStatus: 'in_progress',
            toStatus: 'done',
            points: item.storyPoints,
            createdAt: completedAt,
          },
        });
      } else if (item.status !== 'todo' && item.status !== 'backlog') {
        await prisma.taskEvent.create({
          data: {
            taskId: task.id,
            sprintId: sprint.id,
            type: 'status_changed',
            fromStatus: 'todo',
            toStatus: item.status,
            points: item.storyPoints,
            createdAt: isoDaysAgo(Math.max(item.createdDaysAgo - 1, 0), 14),
          },
        });
      }
    }
  }
}

function seedTask(
  title: string,
  status: string,
  storyPoints: number,
  priority: string,
  labels: string[],
  assigneeEmail: string,
  completedDaysAgo: number | undefined,
  createdDaysAgo: number,
): SeedTask {
  return {
    title,
    description: `${title} for the Cadence delivery board.`,
    status,
    storyPoints,
    priority,
    labels,
    assigneeEmail,
    completedDaysAgo,
    createdDaysAgo,
  };
}
