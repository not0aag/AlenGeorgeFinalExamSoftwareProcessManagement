# Risk register

| ID  | Risk                                                | Likelihood | Impact | Mitigation                                                                      | Owner       |
| --- | --------------------------------------------------- | ---------- | ------ | ------------------------------------------------------------------------------- | ----------- |
| R1  | SQLite write contention under concurrent demo users | Medium     | Medium | Document SQLite as the local/demo store; keep the schema PostgreSQL-ready       | API         |
| R2  | JWT secret left at the development default          | Medium     | High   | `.env.example` requires replacement; production deploys must set `JWT_SECRET`   | Ops         |
| R3  | Coverage gate drifts as features grow               | Medium     | Medium | CI fails under 80% API lines; new routes need integration tests                 | QA          |
| R4  | Drag-and-drop regressions on the board              | Medium     | High   | Playwright moves a card across columns                                          | Web         |
| R5  | Seed data dates go stale                            | Low        | Low    | Seed uses offsets from the current day                                          | API         |
| R6  | Dependency advisories in Prisma or Zod              | High       | Medium | Dependabot weekly PRs; quality workflow fails on critical production advisories | Maintainers |
| R7  | GitHub Pages hosts the UI without an API            | Medium     | Medium | Pages is a static preview; full stack runs locally or in Docker                 | Docs        |
| R8  | Original exam workflow is accidentally rewritten    | Low        | Medium | `helloAlenGeorge.yaml` is preserved and documented                              | Maintainers |
| R9  | Demo credentials reused outside local evaluation    | Medium     | High   | README states they are public demo values only                                  | Security    |
| R10 | E2E flake from animation or drag timing             | Medium     | Medium | Playwright retries, traces, and a dedicated CI job                              | QA          |
