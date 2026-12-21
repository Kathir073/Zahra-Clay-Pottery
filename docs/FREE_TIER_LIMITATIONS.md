# Free-Tier Limitations & Cost Awareness

ZAHRA targets **zero fixed monthly infrastructure costs** during initial launch. Free tiers have practical limits:

| Service | Free-Tier Benefit | Key Limitations & Risks |
|---|---|---|
| **Cloudflare Workers** | Free daily request quota & global CDN | CPU time and daily request limits; overages require a paid plan if exceeded. |
| **Render (Free Web Service)** | Free hosting for Flask API | **Cold starts** after ~15 min of inactivity (30–60s first request); limited monthly hours; ephemeral filesystem. |
| **Neon PostgreSQL** | Free serverless Postgres tier | Storage and compute-hour caps; database scales to zero when idle. |
| **Cloudflare R2** | Free monthly storage & egress allowance | Requires careful media sizing (WebP/AVIF, KTX2); overage billing applies once free quota is exceeded. |
| **Resend** | Free monthly email allowance | Production sending requires a verified custom domain and DNS records. |
| **Cashfree Payments** | No fixed setup fee (Sandbox free) | **Transaction fees** apply to live payments; KYC verification required before going live. |
| **GitHub Actions** | Free minutes on public repos | Usage caps apply if switched back to private. |

Do not enable paid upgrades or live billing without explicit approval.
