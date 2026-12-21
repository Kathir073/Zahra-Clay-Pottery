# CI/CD Rules

- All changes must pass `.github/workflows/ci.yml` before merging to `main`.
- Never skip failed tests or weaken linting/typechecking rules to make CI pass.
- Use frozen lockfiles (`pnpm install --frozen-lockfile`, `uv sync --frozen`) in CI.
- Keep `.github/workflows/deploy-production.yml` inactive until cloud infrastructure and secrets are approved.
- Production deployments must target the exact validated release commit and verify health endpoints afterward.
