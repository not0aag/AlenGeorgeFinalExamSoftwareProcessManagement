# ADR 005: React and Vite for the sprint board

## Status

Accepted

## Context

The UI needs a kanban board, charts, theme switching, and a fast local loop.

## Decision

Use React 19, Vite, Tailwind CSS, dnd-kit, and Recharts.

## Consequences

- The web app builds to static assets that nginx or Pages can host.
- Chart and drag-and-drop libraries increase bundle size; that is acceptable for a showcase.
- Component tests cover login, navigation, and task editing; Playwright covers the board flow.
