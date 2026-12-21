# CI/CD

## Workflows
1. **`.github/workflows/ci.yml`** — Triggers on pushes to `main` and feature branches, PRs to `main`, and `workflow_dispatch`.
   - Frontend: ESLint, Prettier check, TypeScript typecheck, Vitest, Next.js build, OpenNext build validation.
   - Backend: Ruff lint, Ruff format check, Pytest (including app init & health endpoints).
   - E2E: Playwright smoke check config.
2. **`.github/workflows/security.yml`** — Runs `pnpm audit`, `pip-audit`, and secret scanning (`gitleaks`) on PRs, pushes to `main`, and weekly schedule.
3. **`.github/workflows/deploy-production.yml`** — Explicitly **inactive** until Render/Cloudflare infrastructure and GitHub Secrets are approved.

## Rollback Strategy
- **Frontend:** Roll back to the previous Cloudflare Workers deployment version.
- **Backend:** Redeploy the previous known-good Git commit SHA on Render.
- **Database (future):** Use backward-compatible migrations only; never run automated destructive rollbacks in production.
