# Backend Rules (`apps/api`)

- Use Python 3.12 and `uv` for dependency management.
- Initialize Flask using the application factory pattern (`create_app`).
- Use modular Blueprints under `/api/v1/`.
- Maintain separation between routes, schemas, services, repositories, models, middleware, and utils.
- Health endpoints (`/health`, `/api/v1/health`, `/api/v1/version`) must never expose sensitive infrastructure information.
- Never introduce SQLite as a silent production fallback for PostgreSQL.
- Use structured JSON error responses and safe logging with request correlation IDs.
