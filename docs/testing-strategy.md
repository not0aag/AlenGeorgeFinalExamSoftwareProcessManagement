# Testing strategy

Cadence follows a test pyramid: many fast unit tests, a solid API integration layer, a few component tests, and a thin Playwright suite for the critical path.

## Pyramid

| Layer       | Tool                      | Scope                                                  |
| ----------- | ------------------------- | ------------------------------------------------------ |
| Unit        | Vitest                    | Shared metrics, Zod schemas, password helpers, mappers |
| Integration | Vitest + Fastify `inject` | Every public API route, auth, and error path           |
| Component   | Testing Library           | Login form, shell navigation, task drawer              |
| End-to-end  | Playwright                | Login, create task, move task, insights, create sprint |

## Coverage targets

- API statements/lines: **80% minimum**, currently above 90%.
- API branches: 70% minimum in Vitest thresholds.
- Shared package: 80% lines.
- Web: component tests for the highest-risk UI, not a coverage gate.

CI uploads coverage artifacts from the Node 22 job.

## Environments

- Unit and integration tests use `apps/api/prisma/test.db`.
- Playwright uses `apps/api/prisma/e2e.db` and seeds on API start.
- Local development uses `apps/api/prisma/dev.db`.

## What is deliberately not mocked

API integration tests use a real Prisma client and SQLite database. That catches schema, mapping, and auth mistakes that mocks would hide.

## Failure handling

- Playwright retries twice in CI.
- Traces, screenshots, and video are retained on failure.
- Coverage thresholds fail the CI job rather than reporting silently.

## How to run

```bash
npm test
npm run test:coverage
npm run e2e
```
