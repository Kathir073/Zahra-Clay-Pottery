# Testing

## Frontend (`apps/web`)
- Framework: **Vitest**
- Run: `pnpm test:web`
- Also enforced: ESLint (`pnpm lint:web`), Prettier (`pnpm format:web`), TypeScript (`pnpm typecheck:web`).

## Backend (`apps/api`)
- Framework: **Pytest**
- Run: `pnpm test:api`
- Covers: Flask app factory creation, `/health`, `/api/v1/health`, `/api/v1/version`, `X-Request-ID` header, and structured 404 JSON error responses.
- Also enforced: Ruff lint (`pnpm lint:api`) and Ruff format check (`pnpm format:api`).

## End-to-End (`tests/e2e`)
- Framework: **Playwright**
- Smoke tests validate basic navigation and live frontend-to-backend connectivity.
