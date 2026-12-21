# ZAHRA — Luxury Immersive 3D Clay Pottery E-Commerce Platform

> *Earth. Art. Elegance.*

Handcrafted clay pottery, ceramic products, home decor, and premium lifestyle products — built as a production-grade monorepo with Next.js, Flask, and Cloudflare Workers.

## Status

**Current Phase:** Foundation (Phases 0–3 complete locally; Phase 4 deployment config prepared as inactive templates).
Neon PostgreSQL, Cloudflare R2, authentication, Cashfree payments, 3D homepage, and admin dashboard are planned for subsequent phases and are **not yet implemented**.

## Repository Structure

```text
Zahra-Clay-Pottery/
├── .github/          # CI/CD workflows, security scanning, Dependabot, PR/issue templates
├── .agents/rules/    # Persistent engineering rules
├── apps/
│   ├── web/          # Next.js App Router frontend (TypeScript strict, Tailwind CSS, OpenNext)
│   └── api/          # Flask REST API backend (Python 3.12, uv, Ruff, Pytest)
├── tests/e2e/        # Playwright smoke tests
├── docs/             # Architecture, roadmap, ADRs, free-tier limits, deployment docs
├── AGENTS.md         # Permanent project memory
└── package.json      # Root workspace scripts
```

## Quick Start (Local Development)

### Prerequisites
- Node.js `22.14.0` (see `.node-version`)
- `pnpm` `10.6.5`
- Python `3.12` (see `.python-version`)
- `uv`

### Install & Run
```powershell
# 1. Install frontend workspace dependencies
pnpm install --frozen-lockfile

# 2. Install backend dependencies
uv sync --directory apps/api --frozen

# 3. Copy environment template (no secrets required for foundation)
Copy-Item .env.example apps/api/.env
Copy-Item .env.example apps/web/.env.local

# 4. Run Flask backend (http://127.0.0.1:5000)
pnpm dev:api

# 5. Run Next.js frontend (http://127.0.0.1:3000)
pnpm dev:web
```

### Verification Commands
```powershell
pnpm lint:web
pnpm format:web
pnpm typecheck:web
pnpm test:web
pnpm build:web
pnpm lint:api
pnpm format:api
pnpm test:api
```

## Documentation
- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Tech Stack](docs/TECH_STACK.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Local Development](docs/LOCAL_DEVELOPMENT.md)
- [CI/CD](docs/CI_CD.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Environment Variables](docs/ENVIRONMENT_VARIABLES.md)
- [Testing](docs/TESTING.md)
- [Security](docs/SECURITY.md)
- [Free-Tier Limitations](docs/FREE_TIER_LIMITATIONS.md)
- [ADRs](docs/adr/)

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
