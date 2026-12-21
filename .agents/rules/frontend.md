# Frontend Rules (`apps/web`)

- Use Next.js App Router with React and TypeScript in `strict` mode.
- Use Tailwind CSS for styling with the approved ZAHRA design tokens.
- Keep API calls behind typed helpers using `NEXT_PUBLIC_API_BASE_URL`.
- Never expose backend secrets or private keys via `NEXT_PUBLIC_*` variables.
- Ensure compatibility with Cloudflare Workers via `@opennextjs/cloudflare` (avoid Node-only APIs in Edge/Worker runtime paths).
- Only install feature dependencies (Three.js, R3F, GSAP, Zustand, TanStack Query, etc.) in their respective phases.
