# Environment Variables

See `.env.example` for the complete template. Never commit real `.env` files.

## Active (Foundation)
| Variable | Location | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `apps/web` | Flask API base URL (`http://127.0.0.1:5000` locally) |
| `NEXT_PUBLIC_APP_URL` | `apps/web` | Storefront URL (`http://127.0.0.1:3000` locally) |
| `APP_ENV` | `apps/api` | Environment name (`development`, `testing`, `production`) |
| `APP_VERSION` | `apps/api` | Semantic version returned by `/api/v1/version` |
| `FRONTEND_URL` | `apps/api` | Primary frontend origin |
| `CORS_ALLOWED_ORIGINS` | `apps/api` | Comma-separated allowed CORS origins |

## Planned (Future Phases)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (Phase 16)
- `DATABASE_URL` (Phase 5 — Neon PostgreSQL)
- `JWT_SECRET_KEY` (Phase 7 — Auth)
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL` (Phase 6 — Cloudflare R2)
- `CASHFREE_CLIENT_ID`, `CASHFREE_CLIENT_SECRET`, `CASHFREE_ENV` (Phase 12 — Cashfree)
- `RESEND_API_KEY` (Phase 15 — Transactional Email)
