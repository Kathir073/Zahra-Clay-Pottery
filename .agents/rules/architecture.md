# Architecture Rules

- Maintain strict monorepo separation: `apps/web` (Next.js frontend) and `apps/api` (Flask backend).
- Do not mix frontend build artifacts into the backend or vice versa.
- Never implement future roadmap phases without explicit user approval.
- Keep `pnpm-lock.yaml` and `apps/api/uv.lock` committed and up to date.
- Store large production media (`.glb`, `.gltf`, `.hdr`, `.exr`, `.ktx2`, `.blend`, video) in Cloudflare R2, never in Git.
