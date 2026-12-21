# ADR-002: Next.js Frontend and Flask Backend Separation

- **Status:** Accepted
- **Decision:** Separate the Next.js App Router storefront (`apps/web`) from the Python 3.12 Flask REST API (`apps/api`).
- **Rationale:** Leverages React/Three.js ecosystem on the frontend (Cloudflare Workers) while using Python for payments, PDF invoices (ReportLab), image processing (Pillow), and structured business logic (Render).
