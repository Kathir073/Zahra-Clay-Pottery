# Contributing to ZAHRA

Thank you for contributing to ZAHRA. We follow **GitHub Flow** and **Conventional Commits**.

## Branch Naming
- `main` — production-ready code only
- `feat/*` — new features
- `fix/*` — bug fixes
- `chore/*` — infrastructure, tooling, and maintenance
- `docs/*` — documentation updates
- `test/*` — testing additions and improvements
- `hotfix/*` — urgent production fixes

## Commit Standard (Conventional Commits)
Use clear, scoped commit messages:
- `chore: initialize monorepo architecture`
- `ci: configure frontend and backend validation`
- `feat: add product catalogue`
- `fix: resolve checkout validation`
- `test: add health endpoint coverage`
- `docs: update deployment documentation`

Avoid generic messages (`updated`, `changes`, `final`, `completed`).

## Pull Request Checklist
1. Branch from `main` using the naming conventions above.
2. Keep changes focused on the current approved phase.
3. Do not commit `.env` files, secrets, or large binary assets.
4. Run local lint, format, typecheck, test, and build commands.
5. Open a PR targeting `main` and fill out the PR template.
6. Ensure all GitHub Actions CI checks pass before requesting merge approval.
