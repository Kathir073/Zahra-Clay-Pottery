# Deployment

Live production deployment is **not yet activated**.

## Target Platforms
- **Frontend (`apps/web`):** Cloudflare Workers via `@opennextjs/cloudflare` (`wrangler.jsonc`).
- **Backend (`apps/api`):** Render Web Service (Python 3.12, Gunicorn `wsgi:app`).

## Required Future GitHub Actions Secrets
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `RENDER_API_KEY`
- `RENDER_SERVICE_ID`

## Pre-Activation Checklist
1. Provision Render web service and disable automatic branch deploys (GitHub Actions is the sole controller).
2. Provision Cloudflare Workers project and disable duplicate Git integrations.
3. Configure runtime environment variables in Render and Cloudflare.
4. Configure GitHub Actions Secrets.
5. Approve and enable `.github/workflows/deploy-production.yml`.
