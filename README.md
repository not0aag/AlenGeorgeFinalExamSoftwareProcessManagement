# Cadence

**A Software Process Management showcase** built from the original Alen George GitHub Actions exam stub.

Cadence is a team sprint board: kanban flow, sprint planning, burndown, and velocity, wrapped in the artifacts of a real delivery process — requirements, architecture decisions, CI gates, and release discipline.

[![CI](https://github.com/not0aag/AlenGeorgeFinalExamSoftwareProcessManagement/actions/workflows/ci.yml/badge.svg)](https://github.com/not0aag/AlenGeorgeFinalExamSoftwareProcessManagement/actions/workflows/ci.yml)
[![E2E](https://github.com/not0aag/AlenGeorgeFinalExamSoftwareProcessManagement/actions/workflows/e2e.yml/badge.svg)](https://github.com/not0aag/AlenGeorgeFinalExamSoftwareProcessManagement/actions/workflows/e2e.yml)
[![Quality](https://github.com/not0aag/AlenGeorgeFinalExamSoftwareProcessManagement/actions/workflows/quality.yml/badge.svg)](https://github.com/not0aag/AlenGeorgeFinalExamSoftwareProcessManagement/actions/workflows/quality.yml)

![Cadence sprint board in light mode](docs/screenshots/board-light.png)

![Cadence insights with burndown and velocity](docs/screenshots/insights-light.png)

![Cadence sprint board in dark mode](docs/screenshots/board-dark.png)

## What you can do

- Sign in with the seeded demo account and land on an active sprint.
- Drag tasks across Backlog, To Do, In Progress, Review, and Done.
- Create sprints, activate a time box, and edit task details.
- Inspect burndown and velocity charts in light or dark mode.

Demo login: the sign-in form is prefilled with the seeded local account `alen@cadence.dev`. Those values exist only for local evaluation and are not production credentials.

## Architecture

```mermaid
flowchart LR
  Web["React + Vite board"] --> API["Fastify API"]
  API --> DB["Prisma + SQLite"]
  Shared["@cadence/shared"] --> Web
  Shared --> API
```

More detail lives in [docs/architecture.md](docs/architecture.md).

## Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run db:setup
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:3001/api/health

Local scripts load `.env` when it exists, then fall back to `.env.example` and a local SQLite path. Copy `.env.example` to `.env` if you want to override ports or the JWT secret.

### Docker

```bash
docker compose up --build
```

The UI is then available at http://localhost:8080 with seeded demo data.

### Codespaces

Open the repository in a devcontainer. The post-create command installs dependencies and seeds the database.

## Testing and CI

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run test:coverage
npm run e2e
```

| Workflow                                                 | Purpose                                                        |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| [`ci.yml`](.github/workflows/ci.yml)                     | Lint, format, typecheck, coverage, and build on Node 20 and 22 |
| [`e2e.yml`](.github/workflows/e2e.yml)                   | Playwright against the running stack                           |
| [`quality.yml`](.github/workflows/quality.yml)           | Dependency audit and CodeQL                                    |
| [`release.yml`](.github/workflows/release.yml)           | Tag-driven GitHub Release                                      |
| [`deploy-pages.yml`](.github/workflows/deploy-pages.yml) | Manual GitHub Pages deploy after Pages is enabled              |

The original exam workflow is still in place:

```yaml
# .github/workflows/helloAlenGeorge.yaml
- name: Print greeting
  run: echo "Hello World"
- name: Print your name
  run: echo "Alen George"
```

That file is preserved as the historical first CI experiment. New quality gates live beside it rather than replacing it.

## Process documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Delivery process](docs/process.md)
- [Testing strategy](docs/testing-strategy.md)
- [Risk register](docs/risk-register.md)
- [Retrospective](docs/retrospective.md)
- [ADRs](docs/adr/)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)

## Roadmap

- PostgreSQL production profile
- Task event export for audits
- Cycle-time metrics from board history

## License

MIT. See [LICENSE](LICENSE).
