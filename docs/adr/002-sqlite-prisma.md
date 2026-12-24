# ADR 002: Prisma with SQLite for local and CI

## Status

Accepted

## Context

The app needs durable demo data, migrations that are easy to reset, and tests that do not require Docker.

## Decision

Use Prisma ORM with SQLite for local development, automated tests, and the default Docker Compose stack. Keep the model PostgreSQL-ready by avoiding SQLite-only column types.

## Consequences

- `npm run db:setup` is enough to boot the demo.
- Concurrent production traffic would justify PostgreSQL later.
- Prisma Client generation is part of API build and typecheck.
