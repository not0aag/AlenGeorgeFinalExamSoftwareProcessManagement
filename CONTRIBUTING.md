# Contributing

Thank you for improving Cadence. This repository is a Software Process Management showcase, so process hygiene matters as much as the code.

## Setup

```bash
npm install
npm run db:setup
npm run dev
```

The web app runs at http://localhost:5173 and the API at http://localhost:3001.

## Workflow

1. Create a short-lived branch from `main`.
2. Keep commits conventional: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
3. Run `npm run lint`, `npm run format:check`, `npm run typecheck`, and `npm test`.
4. Open a pull request with the Definition of Done checklist.

## Tests

- Shared and API tests: `npm test`
- Coverage: `npm run test:coverage`
- Browser flows: `npm run e2e`

## Documentation

Update the relevant file under `docs/` when behaviour, architecture, or process changes. Architecture decisions belong in `docs/adr/`.
