# Delivery process

Cadence uses a Scrum/Kanban hybrid. Sprints provide cadence, goals, and velocity. The board provides continuous flow inside the sprint.

## Cadence

- Sprint length: two weeks in the seeded data, configurable per sprint.
- Planning: create the sprint, confirm the goal, pull ready stories.
- Daily inspection: board columns and remaining points.
- Review: Done column plus burndown.
- Retrospective: notes captured in `docs/retrospective.md`.

## Definition of Ready

A story is ready when it has a user role, outcome, acceptance criteria, and a MoSCoW priority.

## Definition of Done

A change is done when:

1. Acceptance criteria are met.
2. Automated tests cover the new behaviour.
3. Lint, format, typecheck, and build pass.
4. Documentation is updated if the contract or process changed.
5. The pull request checklist is complete.
6. CI is green on the pull request.

## Branching strategy

The repository follows GitHub Flow:

- `main` is always releasable.
- Work happens on short-lived branches named `cursor/<topic>` or `feature/<topic>`.
- Pull requests require CI. Direct pushes to `main` are reserved for emergency fixes.

The original exam workflow `.github/workflows/helloAlenGeorge.yaml` still runs on pushes to `main` and prints the historical greeting.

## Code review policy

- At least one reviewer other than the author, when collaborators exist.
- Reviewers check correctness, tests, naming, and process docs.
- Authors respond to every blocking comment before merge.

## Release process

1. Merge to `main` after CI, E2E, and quality workflows pass.
2. Update `CHANGELOG.md`.
3. Tag `vMAJOR.MINOR.PATCH`.
4. `release.yml` rebuilds, retests, and publishes a GitHub Release.

## Versioning

Cadence uses Semantic Versioning:

- MAJOR: incompatible API or data changes
- MINOR: backward-compatible features
- PATCH: fixes and documentation

## Quality gates

| Gate           | Command                | CI workflow   |
| -------------- | ---------------------- | ------------- |
| Format         | `npm run format:check` | `ci.yml`      |
| Lint           | `npm run lint`         | `ci.yml`      |
| Types          | `npm run typecheck`    | `ci.yml`      |
| Tests          | `npm test` / coverage  | `ci.yml`      |
| E2E            | `npm run e2e`          | `e2e.yml`     |
| Audit / CodeQL | scheduled and PR       | `quality.yml` |
