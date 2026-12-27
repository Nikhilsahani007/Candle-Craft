# Delivery roadmap
No hard launch date or cost committed. Indicative sequencing/gates, not estimates of completion dates. One development branch already exists; create focused feature branches from it when needed; PR into development after review. Production main protected by workflow policy (actual branch settings require owner review); never merge until explicit approval.
| Phase | Deliverables | Exit gate |
|---|---|---|
| 0 Documentation | audit, specs, decision register, docs-only commit | owner accepts scope and pending decisions |
| 1 Academy foundation | academy scaffold + CI, brand and legal pages, auth/RBAC, migrations/seed, course/strategy/book reader, admin drafts/review, progress, payment sandbox and entitlement rules | T01–06,17,19,22; content inventory + rights; isolated preview; no live billing until C4 |
| 2 Practice core | synthetic data registry, deterministic replay engine/ledger, responsive chart, orders/drawings/indicators/sizing, 5 initial chart challenges, rubric, feedback, dashboard/daily | engine fixture tests, no lookahead, T07–12,18,20–22; C2 before any real history |
| 3 Mastery | journal, declarative backtest worker, holdout analysis, sixth challenge, assessment and certificates | reproducibility, T13–14 and C6; no accreditation claim |
| 4 Ecosystem | moderated community + opt-in skills ranking and classes, rule builder, research, constrained tutor | T15–16, privacy/cost/moderation and compliance review |
| 5 Readiness | harden accessibility/performance/security, backup/restore, legal + provider + content approvals, docs and operational runbook | all relevant tests passed, explicit owner approval for production merge |
## First implementation sprint (proposed)
1. Review D01–D12; select package manager and approved stable versions; verify separate Vercel project and environment; scaffold academy/ without modifying public site.
2. Set up strict TS, lint/typecheck/test/build, CI, design tokens, navigation and responsive states; sample synthetic fixtures.
3. Supabase local/staging schema: profiles, roles/consent, versioned courses/lessons, book reader, progress grants/RLS; migration policy tests.
4. Implement admin draft/review and learner vertical slice: published course → login → lesson → quiz → resume; seed one approved sample lesson or clearly placeholder internal.
5. Review UI and acceptance evidence with owner; plan strategies, book assets and payments test. No private customer material in Git.
## Dependency sequence
Identity/RLS → content/versioning/entitlements → academy reader/admin → data registry → replay engine → challenges/scoring → dashboard → analytics/backtest → certificates/community/tutor. Engine correctness before trading UI embellishment. Data license and compliance parallel owner work; synthetic-only until authorization. 
## Operational risks
Data provider may forbid simulation: keep fictional data as lasting fallback, adjust positioning and historical claims. Content rights/timeframe unresolved: gate strategy publication, proceed with generic foundations. Scope creep: vertical slice and feature flags; payments/tutor not required for educational pilot. Backend cost and video egress: pilot quota/cost alert and evaluate actual usage. No launch or timeline commitment until owner approves backlog and resourcing.
