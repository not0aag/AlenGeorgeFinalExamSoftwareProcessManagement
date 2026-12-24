# Security policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | Yes       |

## Reporting a vulnerability

Please open a private advisory or contact the repository owner. Do not file public issues for undisclosed vulnerabilities.

## Demo credentials

The seeded account `alen@cadence.dev` is a public evaluation login. Rotate `JWT_SECRET` and replace demo users before any shared deployment.

## Secrets

Never commit `.env` files that contain production secrets. Local SQLite URLs are not secrets. Configuration examples live in `.env.example`.
