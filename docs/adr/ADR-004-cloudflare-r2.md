# ADR-004: Cloudflare R2 Media Storage

- **Status:** Accepted (Implementation Planned — Phase 6)
- **Decision:** Store product images (WebP/AVIF) and 3D assets (GLB/KTX2) in Cloudflare R2 using Boto3 S3-compatible presigned URLs.
- **Rationale:** Keeps large binaries out of Git and eliminates high egress fees for media-heavy 3D e-commerce.
