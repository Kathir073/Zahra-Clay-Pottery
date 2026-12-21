# Infrastructure Provisioning Guide (Phase 4)

This guide covers the **zero-cost** setup for Render (backend) and Cloudflare Workers (frontend).
**GitHub Actions** is the sole authoritative deployment controller — do not enable automatic Git deploys on Render or Cloudflare.

## 1. Render (Backend API — `apps/api`)
1. Sign in to [Render](https://render.com) with your GitHub account.
2. Click **New → Blueprint** and select `Kathir073/Zahra-Clay-Pottery`.
3. Render reads [`render.yaml`](../render.yaml) (Free plan, `autoDeploy: false`, health check `/health`).
4. Set the two runtime environment variables in Render Dashboard:
   - `FRONTEND_URL`: your Cloudflare Workers URL (e.g. `https://zahra-web.<your-subdomain>.workers.dev`)
   - `CORS_ALLOWED_ORIGINS`: same URL (comma-separated if adding a custom domain later)
5. Copy your **Service ID** (`srv-...`) from the Render service URL.
6. Create an API key under **Account Settings → API Keys**.

## 2. Cloudflare Workers (Frontend — `apps/web`)
1. Sign in to [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Note your **Account ID** (right sidebar on the Workers & Pages overview).
3. Create an API token under **My Profile → API Tokens → Create Token** using the **Edit Cloudflare Workers** template.
4. Set `NEXT_PUBLIC_API_BASE_URL` to your Render API URL (e.g. `https://zahra-api.onrender.com`) when deploying.

## 3. GitHub Actions Secrets
In GitHub → **Settings → Secrets and variables → Actions**, add:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `RENDER_API_KEY`
- `RENDER_SERVICE_ID`

Once these 4 secrets are added, `.github/workflows/deploy-production.yml` can be triggered manually from the **Actions** tab with the exact commit SHA from `main`.
