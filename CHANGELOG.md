# Changelog

All notable changes to this project are documented in this file. The format follows Keep a Changelog, and the project uses Semantic Versioning.

## [Unreleased]

### Fixed

- Stop tracking `apps/api/.env` and ignore local `.env` files while keeping `.env.example`.
- Fall back to `.env.example` and the default SQLite path when `.env` is absent.
- Run the Pages deploy workflow only on `workflow_dispatch` so it no longer fails on every push to `main` before GitHub Pages is enabled.

## [1.0.0] - 2026-12-24

### Added

- Cadence sprint board with kanban, sprint planning, burndown, and velocity.
- Fastify API with JWT demo authentication and Prisma/SQLite persistence.
- Shared TypeScript contracts and metric calculators.
- Unit, integration, component, and Playwright tests.
- CI, E2E, quality, release, and Pages workflows.
- Software process documentation, ADRs, and GitHub templates.
- Docker Compose packaging and a Codespaces devcontainer.

### Preserved

- Original exam workflow `.github/workflows/helloAlenGeorge.yaml`.
