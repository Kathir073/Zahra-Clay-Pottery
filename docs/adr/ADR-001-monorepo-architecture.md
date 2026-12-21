# ADR-001: Monorepo Architecture

- **Status:** Accepted
- **Decision:** Keep frontend (`apps/web`), backend (`apps/api`), E2E tests (`tests/e2e`), and documentation (`docs/`) in a single Git repository using `pnpm` workspaces for JavaScript and `uv` for Python.
- **Rationale:** Atomic cross-stack changes, unified CI/CD, and simpler solo/small-team engineering governance.
