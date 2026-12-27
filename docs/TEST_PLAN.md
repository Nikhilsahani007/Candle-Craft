# Test plan and acceptance gates
Phase 0 documentation only; no runtime tests executed. Future implementation uses Vitest unit/property tests, SQL integration/RLS tests, Playwright end-to-end, manual a11y and visual review, synthetic test fixtures; test-mode payments, no real securities or production customer data. CI checks lint, typecheck, unit, migration reset, policy, build, E2E smoke, dependency and secret scan. Report browser versions, fixture versions, commit, environment, pass/fail/skips; don't equate mocked adapter tests with real service validation.
| Test ID / trace | Scenario | Expected |
|---|---|---|
| T01 P1 | Guest direct private API, unverified adult registration, expiry/reset, CSRF | No private data/privileged mutations; correct verified flow. |
| T02 P2 | enroll, read/video/quiz, resume on second device, repeat completion | Stable version, recorded progress once, correct denominator. |
| T03 P3 | draft strategy, rejected review, approved version, edit next revision | Only approved published version visible, no invented rules. |
| T04 P4 | bookmarked block, private note, forbidden media path, expired URL | Correct anchor, isolation, no unauthorized download. |
| T05 P5 | editor publish attempt, reviewer publish, audit log, support access | Permission barrier, version atomically published, traceable. |
| T06 P5 | checkout wrong amount, forged signature, duplicate/out-of-order webhook, refund | No invalid grant; exactly one verified entitlement; consistent refund. |
| T07 P6 | new synthetic session, pause/step, refresh, reset, interval change | ₹100k virtual balance; deterministic cursor, no old attempt reset. |
| T08 P6 | engine fixtures A–E plus insufficient cash, short-sell, limit miss, gap, two bracket touches, fees, rounding | Exact reference arithmetic, no negative balances; conservative documented behavior. |
| T09 P6/P7 | devtools data, network, JS bundle, chart autoscale, indicators, solution endpoints before locked submission | No future bar/key or hidden range exposure. |
| T10 P7 | fakeout, losing-but-disciplined, lucky profit and explicit abstention | Rubric based on evidence/process; P&L zero weight, immutable submission. |
| T11 P7 | concurrent requests, stale revision, identical idempotent replay vs changed body | Exactly one effect, stable replay, 409 conflict. |
| T12 P8 | no evidence, 2 evidence samples, retries, IST midnight and timezone changes | Not assessed/insufficient, no inflation, correct streak. |
| T13 P9 | journal owner isolation, deterministic backtest, train/test isolation, cancel + timeout | No lookahead, reproducible, limits honored. |
| T14 P10 | fail/pass, repeated issue, revoke, unauthenticated token | No certificate unless eligible; one verified credential; privacy and revocation. |
| T15 P11 | class register, moderation report, impersonation, opt-out, repeat attempts | Correct access and moderation, no public private info, no cash incentive. |
| T16 P12 | prompt injection, personalized recommendations, source retrieval, AST injection | Refuse out-of-scope advice, cite approved sources, reject executable code. |
| T17 all | direct DB anon/student A vs B/editor/reviewer/service path; role tamper | Explicit grants+RLS and server controls hold. |
| T18 all | malformed OHLC, gaps, expired/missing approval, recent real data, revoked license | Reject/quarantine; no delivery; audit. |
| T19 all | 320/375/768/1024/1440 width, keyboard, screen reader, captions, reduced motion, contrast | No clipping, all workflows accessible, chart data alternative, no hover dependency. |
| T20 all | 100 concurrent pilot replay steps, measured mobile LCP, worker queue stress | SRS thresholds or documented approved remediation; no cross-session leakage. |
| T21 all | backup/restore isolated, dependency outage, network loss during step/order | RPO/RTO validation, no duplicate order; recover consistent state. |
| T22 branch | Compare original source tree and config; preview and production smoke before release | No changes to Coming Soon until approved cutover; branch only until sign-off. |
## Engine unit/property cases
Random valid OHLC, deterministic same input/seed; aggregate partial buckets no future, tick/lot rules, no fills before eligible bar, late order rejected at market end, gap stop adverse, limit price respected, OCO single leg, reserve cancellation, partial position cost allocation, equity conservation, zero-denominator metrics, missing bars, duplicate IDs, concurrency. Test server clock and session/calendar boundaries, chart-visible bounds. Compare backtest/replay with identical event script.
## Manual testing and release gates
Phase 1: T01–06, 17,19,22 plus content QA; Phase 2: T07–12,18,20–22; Phase 3: T13–14; Phase 4: T15–16. Regression previous phase. Compliance C1–C6 and data approval separately; real integrations test in isolation. Critical/high defect zero; other issues owner disposition. Product acceptance of representative lessons, books, strategies and full student/admin journey; staging restore and payment test; exact commit and preview URL; QA report and owner explicit merge approval. Merge via reviewed PR, then verify production and rollback to known release if required.
