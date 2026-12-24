# ADR 004: GitHub Actions as the quality gate

## Status

Accepted

## Context

The exam repository already used GitHub Actions. The showcase should extend that process rather than replace the historical workflow.

## Decision

Keep `helloAlenGeorge.yaml` unchanged. Add CI, E2E, quality, release, and Pages workflows. Fail CI when lint, types, tests, coverage, or build fail.

## Consequences

- Pull requests get a visible process, not only a local checklist.
- The original exam workflow still prints its greeting on `main`.
- Pages deployment is optional and documented separately from the API.
- The Pages workflow is manual (`workflow_dispatch`) until the repository owner enables GitHub Pages.
