# Retrospective notes

These notes capture how the showcase was shaped after the original exam submission, which only contained a greeting workflow.

## What went well

- The original GitHub Actions file remains intact, so the exam artifact is still reviewable.
- Shared metric functions keep burndown logic testable without the UI.
- Seed data makes the board look like a real team on first launch.

## What was hard

- npm workspaces need the shared package built before API typecheck.
- Prisma and SQLite are simple locally, but production would want PostgreSQL.
- Browser drag-and-drop needs an end-to-end test; unit tests cannot prove it.

## Actions

1. Keep CI matrix on Node 20 and 22.
2. Treat coverage and Playwright as merge gates.
3. Revisit PostgreSQL if the app is hosted for multiple concurrent users.
4. Refresh seed copy when the product vocabulary changes.

## Process experiments to try next

- Add a PR labeler for `story`, `bug`, and `process`.
- Publish API docs from the Zod schemas.
- Record cycle time from task events.
