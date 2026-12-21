# Security Policy

## Reporting a Vulnerability
If you discover a security vulnerability in ZAHRA, please **do not** open a public GitHub issue with exploit details.
Instead, contact the repository maintainer directly via GitHub with:
- A clear description of the issue and affected component.
- Steps to reproduce or proof of concept.
- Potential impact and suggested remediation if known.

## Security Standards
- Never commit secrets, API keys, tokens, or `.env` files.
- Never expose backend secrets through `NEXT_PUBLIC_*` environment variables.
- Automated dependency and secret scanning run via `.github/workflows/security.yml`.
- GitHub Dependabot monitors npm, pip/uv, and GitHub Actions dependencies.
