# AGENTS.md — ZAHRA Engineering Memory

## Project Identity
- **Project Name:** ZAHRA
- **Title:** ZAHRA — Luxury Immersive 3D Clay Pottery E-Commerce Platform
- **Tagline:** Earth. Art. Elegance.
- **Repository:** `https://github.com/Kathir073/Zahra-Clay-Pottery.git`

## Finalized Technology Stack
- **Frontend (`apps/web`):** Next.js App Router, React, TypeScript (strict), Tailwind CSS, shadcn/ui, Lucide React, Zustand, TanStack Query, React Hook Form, Zod, Recharts
- **3D & Motion (future phases):** Three.js, React Three Fiber, Drei, Postprocessing, GSAP + ScrollTrigger, Lenis, Motion, Blender, GLB/glTF, PBR, HDRI, glTF Transform, KTX2
- **Backend (`apps/api`):** Python 3.12, Flask (application factory), REST API (`/api/v1/`), SQLAlchemy, Flask-Migrate, Psycopg, Flask-JWT-Extended, Flask-CORS, Flask-Limiter, Pydantic, Argon2, Gunicorn, ReportLab, Pillow, FFmpeg
- **Database (Phase 5):** Neon Serverless PostgreSQL (no SQLite silent fallback in production)
- **Object Storage (Phase 6):** Cloudflare R2 (Boto3 S3-compatible, presigned URLs, WebP/AVIF)
- **Payments (Phase 12):** Cashfree Payments (JS/Python SDK, Orders API, Webhooks, Refunds, Sandbox), optional UPI manual verification, COD. **Do NOT integrate Razorpay.**
- **Infrastructure:** Cloudflare Workers + OpenNext (frontend), Render (backend), Cloudflare CDN/Turnstile/Web Analytics, Resend (email), GitHub Actions, Dependabot
- **Tooling:** `pnpm`, `uv`, ESLint, Prettier, Ruff, Vitest, Pytest, Playwright, Conventional Commits

## Non-Negotiable Rules
1. **Zero-Investment Strategy:** Open-source and commercially permitted free-tier services only. Never purchase paid plans or enable billing without explicit user approval.
2. **Phase Discipline:** Never implement future phases prematurely. Only install dependencies required by the current phase.
3. **Security:** Never commit `.env` files, secrets, tokens, or credentials. Never expose backend secrets via `NEXT_PUBLIC_*`. Validate all inputs. Use minimal GitHub Actions permissions.
4. **Git Workflow:** GitHub Flow on `https://github.com/Kathir073/Zahra-Clay-Pottery.git`. Use Conventional Commits. Never `git push --force` or `git reset --hard`. Never push unfinished code directly to `main`.
5. **CI/CD Authority:** Every change must pass CI before merging. Never weaken checks or fabricate test/deployment results. Keep production deployment inactive until cloud credentials are approved.
6. **Large Assets:** Never commit `.glb`, `.gltf`, `.hdr`, `.exr`, `.ktx2`, `.blend`, `.psd`, or video files to Git. Store production media in Cloudflare R2.
7. **Brand Identity:** Ivory `#F5EFE6`, Terracotta `#B66D48`, Sand `#D2BCA3`, Earth Brown `#38271F`, Muted Gold `#B89A60`. Headings: `Cormorant Garamond`. Body/UI: `Manrope`.
