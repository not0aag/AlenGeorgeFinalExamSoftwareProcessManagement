# Requirements

Cadence is a team sprint board used to demonstrate Software Process Management. Requirements are written as user stories with acceptance criteria and MoSCoW priority.

## Actors

- **Delivery lead** plans sprints, inspects burndown, and protects the Definition of Done.
- **Engineer** moves work across the board and updates task details.
- **Reviewer** checks quality gates before a change is merged.

## User stories

### US-01 Sign in to the workspace — Must

As an engineer, I want to sign in with a demo account so that I can open the seeded board immediately.

**Acceptance criteria**

- Valid credentials return a JWT and the current user profile.
- Invalid credentials return `401` with a stable error envelope.
- Unauthenticated API calls to board resources return `401`.

### US-02 View the kanban board — Must

As an engineer, I want to see sprint tasks in Backlog, To Do, In Progress, Review, and Done so that stand-up status is visible.

**Acceptance criteria**

- The active sprint is selected by default.
- Each card shows title, story points, priority, labels, and assignee.
- The board is usable with keyboard focus and labelled columns.

### US-03 Move work across columns — Must

As an engineer, I want to drag a task to another column so that status changes are recorded.

**Acceptance criteria**

- Dropping a card on a column updates the task status.
- Completing a task sets `completedAt` and writes a task event.
- Burndown remaining points decrease after a task is marked Done.

### US-04 Create and edit tasks — Must

As an engineer, I want to add and edit tasks so that newly discovered work enters the sprint.

**Acceptance criteria**

- A title of at least two characters is required.
- Story points are integers from 0 to 21.
- Assignees must belong to the workspace.

### US-05 Manage sprints — Must

As a delivery lead, I want to create and activate sprints so that the team works to a time box and goal.

**Acceptance criteria**

- End date must be after start date.
- Activating a sprint marks any other active sprint on the board as completed.
- Planned sprints can hold backlog items before they start.

### US-06 Inspect burndown and velocity — Must

As a delivery lead, I want burndown and velocity charts so that I can inspect delivery health.

**Acceptance criteria**

- Burndown shows ideal and remaining series for each sprint day.
- Future days leave remaining empty rather than inventing progress.
- Velocity shows committed versus completed points for active and completed sprints.

### US-07 Switch theme — Should

As an engineer, I want light and dark mode so that the board is comfortable in different environments.

**Acceptance criteria**

- Theme preference persists in `localStorage`.
- Contrast remains readable for text, cards, and charts.

### US-08 Filter by assignee — Should

As a delivery lead, I want to filter the board by assignee so that I can prepare for one-on-ones.

### US-09 Audit export — Could

As a reviewer, I want an export of task events so that process audits are easier. This is seeded as backlog work and is not implemented in v1.

### US-10 Postgres production profile — Could

As an operator, I want a PostgreSQL deployment profile. SQLite is the supported local and demo store; the schema is documented as PostgreSQL-ready.

## Non-functional requirements

- Local setup completes with `npm install`, database seed, and `npm run dev`.
- API line coverage stays at or above 80%.
- CI runs lint, format, typecheck, tests, and build on Node 20 and 22.
- No production secrets are stored in the repository.
- Demo credentials are public and intended only for local evaluation.

## Out of scope for v1

- Multi-board tenancy and organisation billing
- Real-time collaboration
- Email notifications
- Fine-grained role permissions beyond admin/member labels
