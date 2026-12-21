# Local Development

## Prerequisites
- Node.js `22.14.0`
- `pnpm` `10.6.5`
- Python `3.12`
- `uv`

## Setup
```powershell
pnpm install --frozen-lockfile
uv sync --directory apps/api --frozen
Copy-Item .env.example apps/api/.env
Copy-Item .env.example apps/web/.env.local
```

## Running Locally
- Backend (`http://127.0.0.1:5000`): `pnpm dev:api`
- Frontend (`http://127.0.0.1:3000`): `pnpm dev:web`

## Notes
- No database or cloud credentials are required for the foundation phase.
- The frontend foundation page queries `NEXT_PUBLIC_API_BASE_URL/api/v1/health` to display live backend connectivity.
