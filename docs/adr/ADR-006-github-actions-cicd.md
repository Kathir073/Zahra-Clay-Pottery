# ADR-006: GitHub Actions Controlled CI/CD

- **Status:** Accepted
- **Decision:** Use GitHub Actions as the sole authoritative CI/CD controller for validation, security scanning, and (once enabled) production deployments to Render and Cloudflare Workers.
- **Rationale:** Prevents duplicate deployments, enforces passing CI on the exact release commit, and centralizes auditability.
