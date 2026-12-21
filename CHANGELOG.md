# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Monorepo architecture with `pnpm` workspaces (`apps/web`) and `uv` (`apps/api`).
- Root configuration (`.gitignore`, `.gitattributes`, `.editorconfig`, `.node-version`, `.python-version`, `.env.example`, `package.json`, `pnpm-workspace.yaml`).
- Persistent Antigravity rules (`.agents/rules/`) and `AGENTS.md`.
- Core project documentation and ADRs (`ADR-001` through `ADR-007`).
- Minimal Next.js App Router frontend with strict TypeScript, Tailwind CSS, ZAHRA brand design tokens, and live backend connectivity indicator.
- Minimal Flask application factory backend with `/health`, `/api/v1/health`, `/api/v1/version`, request correlation ID, CORS, and structured error handling.
- GitHub Actions CI, security scanning, Dependabot, PR/issue templates, and inactive production deployment template.
