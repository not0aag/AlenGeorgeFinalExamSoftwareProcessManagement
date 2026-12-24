# Architecture

Cadence is an npm-workspaces monorepo. The web app talks to a Fastify API. Shared Zod schemas and metric calculators live in `@cadence/shared`.

## Context

```mermaid
C4Context
title Cadence system context
Person(engineer, "Engineer", "Plans and updates sprint work")
Person(lead, "Delivery lead", "Inspects burndown and velocity")
System(cadence, "Cadence", "Sprint board and process showcase")
System_Ext(github, "GitHub", "Source control, Actions, releases")
Rel(engineer, cadence, "Uses")
Rel(lead, cadence, "Inspects")
Rel(cadence, github, "Is built and released by")
```

## Containers

```mermaid
C4Container
title Cadence containers
Person(user, "Team member")
Container(web, "Web app", "React, Vite, Tailwind", "Kanban, sprints, charts")
Container(api, "API", "Fastify, Prisma", "Auth, boards, tasks, metrics")
ContainerDb(db, "SQLite", "Prisma", "Users, boards, sprints, tasks, events")
Rel(user, web, "HTTPS")
Rel(web, api, "JSON / JWT")
Rel(api, db, "Prisma Client")
```

## Components

| Component           | Responsibility                                   |
| ------------------- | ------------------------------------------------ |
| `apps/web`          | Login, board, sprint planning, insights, theme   |
| `apps/api`          | REST API, JWT auth, seed data, metrics endpoints |
| `packages/shared`   | Types, Zod contracts, burndown and velocity math |
| `e2e`               | Playwright flows against the running stack       |
| `.github/workflows` | CI, E2E, quality, release, Pages                 |

## Data model

```mermaid
erDiagram
  USER ||--o{ TASK : assigned
  BOARD ||--o{ SPRINT : contains
  BOARD ||--o{ TASK : contains
  SPRINT ||--o{ TASK : scopes
  TASK ||--o{ TASK_EVENT : records

  USER {
    string id
    string email
    string name
    string role
  }
  BOARD {
    string id
    string name
    string description
  }
  SPRINT {
    string id
    string name
    string status
    datetime startDate
    datetime endDate
  }
  TASK {
    string id
    string title
    string status
    int storyPoints
    string priority
  }
  TASK_EVENT {
    string id
    string type
    string fromStatus
    string toStatus
  }
```

## Request flow

1. The browser stores a JWT after `/api/auth/login`.
2. Board pages load `/api/boards/:id/snapshot` for sprints, tasks, and users.
3. Drag-and-drop calls `/api/tasks/:id/move`, which writes a `TaskEvent`.
4. Insights load `/api/sprints/:id/metrics` and `/api/boards/:id/velocity`.
5. Shared metric functions keep API responses and unit tests aligned.

## Runtime topology

- Local: Vite on `:5173` proxies `/api` to Fastify on `:3001`. SQLite file `apps/api/prisma/dev.db`.
- Docker Compose: API container seeds SQLite on a volume; nginx serves the web build and proxies `/api`.
- CI: ephemeral SQLite databases for API tests and Playwright.

## Security notes

- Passwords are hashed with bcrypt.
- JWT secret comes from the environment. Local defaults exist only for development.
- CORS is restricted to configured origins.
- Demo credentials are documented and must not be reused in production.
