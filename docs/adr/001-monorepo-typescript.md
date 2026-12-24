# ADR 001: TypeScript monorepo with npm workspaces

## Status

Accepted

## Context

The original repository had no application code. The showcase needs a web UI, an API, and shared contracts without publishing packages.

## Decision

Use npm workspaces with `apps/api`, `apps/web`, and `packages/shared`. TypeScript is the only implementation language.

## Consequences

- Shared Zod schemas prevent the UI and API from drifting.
- Contributors install once at the root.
- The shared package must be built before API typecheck and production start.
