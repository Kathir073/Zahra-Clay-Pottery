# Testing Rules

- Frontend unit tests use Vitest (`pnpm test:web`).
- Backend tests use Pytest (`pnpm test:api`).
- End-to-end smoke tests use Playwright (`tests/e2e/`).
- Never fabricate test results or mark unrun checks as passing.
- Ensure foundation tests run without production database credentials.
