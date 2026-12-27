# Software requirements specification
Status proposed; must/should statements are design acceptance criteria, not current behavior.
| ID | Functional contract | Acceptance check |
|---|---|---|
| P1 | Register adults, verify email, log in/out/reset, session expiry, consent version; guest can see public previews only. | Anonymous cannot fetch private data; expired session redirects safely; account deletion workflow. |
| P2 | List published courses, modules and lesson versions; prerequisites; chapter/media blocks; quiz submit and assignment feedback; idempotent progress. | Completion computed server-side; resume on another device; archived content handled. |
| P3 | Strategy catalogue filter, detail sections, prerequisite links, versioned rule set, examples and assessments. | Draft/unapproved strategies invisible; original timeframe rules required. |
| P4 | Reader supports block text, diagrams, charts, video/transcripts, bookmarks and private notes; short-lived media URLs. | Gated asset blocked even via direct API; bookmark uses stable chapter/block IDs; fallback when video fails. |
| P5 | Role-scoped content CRUD, review/publish/archive, bulk scenario validation, roster search, entitlements, payments, class and certificate configuration, audit history and reports. | Maker/checker distinction; draft preview differs from published public projection; event retries don't duplicate grants. |
| P6 | Create/reset replay session, step/play/pause, draw and annotate, select interval, order preview and place/cancel, paper portfolio/ledger, trade history, indicators and sizing. | New session starts ₹100k by default; no future data and no actual order integration; deterministic fills. |
| P7 | Start versioned attempt, save drafts, submit thesis/zones/action, reveal, score, unlock solution, retry. | Frozen submissions, no answer leakage, correct losing decision can score high. |
| P8 | Course % based on required items, attempt count and distinct solved, session count, streak by IST, skill score with evidence/sample count. | Retrying doesn't inflate solved count; zero data shows not assessed. |
| P9 | Journal trade links/manual observations, export permitted data; queue bounded backtests and compare chronological in/out-of-sample. | Reproduce result from seed/dataset/rules/version; reject lookahead. |
| P10 | Configurable assessment pass, eligibility and issue/revoke completion certificate. | Public verification returns minimal opted-in data; revoked credential invalid. |
| P11 | Class scheduling and joins, community reporting and moderation, opt-in pseudonymous leaderboard, challenge competitions without financial rewards. | Abuse reported; moderation audited; no private profile exposure. |
| P12 | Tutor grounded in approved lessons, restricted to educational scenarios; declarative rule builder; research lab dataset access gates. | No advice or external market feeds; resource limits and source links; cannot execute arbitrary code. |
## Non-functional (provisional measurable targets)
- WCAG 2.2 AA target; keyboard path through charts via accessible table and controls, reduced motion, captions/transcripts, 320px–1440px+ responsive layouts.
- At 100 concurrent pilot sessions: p95 ordinary API <500ms and replay step <750ms excluding long jobs; p95 home LCP <2.5s on defined midrange mobile/4G test profile; no layout shifts interfering with controls. Load-test and revise before claiming.
- 99.5% monthly availability target outside scheduled maintenance; backup RPO 24h, RTO 8h demonstrated in staging. Replay saves progress on every committed action; retry safe. Timeout/error/loading/empty/offline states with accessible messaging.
- UTC timestamps, exchange-session metadata and IST display; decimal prices/fixed-point money; CSV only when permitted. Paginate, server authorize, structured logs with correlation ID, no secrets. User-facing English; localized content independent of UI strings.
- Support last two tested stable Chrome, Edge, Safari, Firefox and Android/iOS browser; practice screen usable without pointer-only interactions. No native apps in initial scope.
## Dependencies
[Architecture](ARCHITECTURE.md), [API](API_SPECIFICATION.md), [Engine](TRADING_ENGINE.md), [Rules](BUSINESS_RULES.md), [Tests](TEST_PLAN.md), [Compliance](COMPLIANCE.md). Real data and payment integration remain disabled until approved. No production deployment in Phase 0.
