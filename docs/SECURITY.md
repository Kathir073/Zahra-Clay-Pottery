# Security

## Implemented Controls
- `.gitignore` excludes `.env*`, private keys, and large binary assets.
- Strict CORS origin allowlist configured via `CORS_ALLOWED_ORIGINS`.
- Minimal permissions in GitHub Actions workflows (`contents: read`).
- Automated `pnpm audit`, `pip-audit`, and secret scanning in `.github/workflows/security.yml`.
- Dependabot configured for npm, pip/uv, and GitHub Actions.
- Structured JSON error handling avoids leaking stack traces in responses.

## GitHub Free Limitations
- Some advanced GitHub features (e.g., enforced branch protection rules on private repos, GitHub Secret Scanning push protection, code owners enforcement) may require paid plans for private repositories. Because this repository is currently public, standard GitHub protections and Actions are available.
