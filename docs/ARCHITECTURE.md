# Architecture and technology evaluation
## Decision
Propose modular monolith: Next.js App Router + TypeScript on Vercel, PostgreSQL + Supabase Auth/Storage, independent domain services, pure deterministic simulator package and background jobs. This fits a small team and avoids distributed operational complexity. No dependency pinned or installed yet.
| Choice | Why / trade-off | Alternative |
|---|---|---|
| Next.js App Router | SSR for public academy, server endpoints and auth; keep chart client-only and cache public content; deployment must use separate academy project. | React/Vite + Express offers decoupling but two deployments. |
| Tailwind + shadcn/ui | Accessible component primitives, tokens and owned component code, rapid responsive development; verify component a11y. | CSS modules if owner prefers; avoid mixing systems arbitrarily. |
| Motion, optional GSAP | Minimal token-based transitions; add GSAP only for approved storytelling sequences, no gratuitous dual library load. | CSS for most UI. |
| Lightweight Charts | Lightweight candlesticks; custom drawing overlays, indicators, replay controls and a11y needed; chart library not a market data feed. | Custom Canvas/SVG costs more; full charting SDK separate license. |
| Supabase/Postgres | Relational versioning, transactional ledger, RLS, auth and object storage. Vendor reliance; preserve SQL migrations, domain interfaces and backup export. | Managed Postgres + independent auth/storage; more ops. |
| Razorpay | Candidate for INR checkout; onboarding, fees, webhook test and policy approval first. | Alternative provider only after review. |
| OpenAI API | Later grounded tutor, not required for main learning; moderation, budget and privacy gates. | Curated search/FAQ alone. |
| Vitest + Playwright | Domain/unit, integration and cross-browser workflows; add SQL policy tests. | Equivalent tools if team standard differs. |

## Shape
```mermaid
flowchart LR
 U[Browser] --> W[Next.js public and authenticated app]
 W --> A[Auth and authorization]
 W --> D[Domain services]
 D --> P[(PostgreSQL private and RLS tables)]
 D --> S[Private media storage]
 D --> E[Replay engine]
 E --> P
 D --> Q[Job queue]
 Q --> J[Bounded worker]
 J --> P
 G[Payment provider] --> H[Verified webhook] --> D
 T[Approved content and datasets] --> D
 J -. later tutor .-> L[LLM gateway]
```
Browser receives only visible bars, authorized subscription data and signed asset URLs; never future prices, solution keys, privileged credentials or hidden rubrics. Server action/API orchestrate transaction and ownership checks; SQL RLS plus explicit grants; service role only restricted server tasks. Reusable pure engine used by server replay and worker; worker persisted job queue and leases with retries, quotas and cancellation, not synchronous Vercel route for long backtests.
## Proposed layout
Keep coming-soon/ and root vercel.json unchanged during development. academy/ (separate Vercel project root) contains app/(marketing), app/(student), app/admin, app/api/v1, components, lib/{auth,db,entitlements,validation}, domain/{content,practice,simulation,billing,assessment}, worker/, tests/, public/. SQL migrations in academy/supabase/migrations with seeds synthetic only. Docs in docs/; root AGENTS.md. Decide package manager and lockfile, supported Node LTS and dependency versions at scaffold; prefer one lockfile, strict TS, lint/typecheck/build/test in CI. Avoid premature monorepo; extract packages when needed.
## Data and integrations
Public catalog projections cached, invalidated on publish; private/session routes no-store. Postgres stores durable state; content blocks validated schemas, object storage media manifest and signed URLs; videos via storage/CDN initially with transcoding/captions when needed. Provider adapters marketData, payments, email, tutor; no external feed without approval. Import dataset version immutable checksum, source provenance, session calendar and policy gate. Do not put protected data in repo or public storage. Use gap-aware data and no fake live labels.
## Environments and ops
Local synthetic seeds + test auth, development branch preview with isolated Supabase and payment test keys, staging rehearsal and owner-approved production. Separate bucket/project/credentials and Vercel deployment settings; production stays current Coming Soon. Feature flags default off for licensed data, payments, tutor, public ranking. Migration expand/backfill/contract; snapshot and rollback plan. Health checks, structured logs, error alerts, job backlog and payment reconciliation, restore exercise. No secrets in repo.
## Reference docs
- https://nextjs.org/docs/app
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://tradingview.github.io/lightweight-charts/docs/5.3 (NOTICE attribution and link; verify selected release)
- https://razorpay.com/docs/webhooks (signature checks, retries and deduplication)
Version-specific APIs to be checked at implementation; no provider accounts or costs verified.
