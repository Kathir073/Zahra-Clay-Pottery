# Architecture

ZAHRA uses a separated monorepo architecture:

- **`apps/web`** — Next.js App Router frontend, deployed to Cloudflare Workers via OpenNext. Communicates with the backend over HTTPS REST (`/api/v1/*`).
- **`apps/api`** — Python 3.12 Flask REST API using the application factory pattern (`create_app`), deployed to Render via Gunicorn.
- **Future Data Layer** — Neon Serverless PostgreSQL (Phase 5) and Cloudflare R2 object storage (Phase 6).

## Operational Endpoints (Implemented)
- `GET /health` — Basic liveness probe (`{ "status": "ok" }`).
- `GET /api/v1/health` — Versioned API health check with correlation ID header `X-Request-ID`.
- `GET /api/v1/version` — Application name and semantic version (no sensitive infrastructure details).
