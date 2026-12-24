# ADR 003: Fastify API with JWT demo authentication

## Status

Accepted

## Context

The board needs authenticated REST endpoints and a seed user that reviewers can use immediately.

## Decision

Use Fastify, bcrypt password hashes, and JWT bearer tokens. Seed a public demo account for evaluation.

## Consequences

- Integration tests can inject requests without opening a port.
- Demo credentials are convenient and unsuitable for a public production deployment.
- `JWT_SECRET` must be overridden outside local development.
