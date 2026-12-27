# API contracts v1 (proposed)
JSON HTTPS /api/v1; same-origin session cookie, CSRF protection for mutations; standardized auth/roles and entitlement checks on every resource. Pagination cursor+limit (default 20 max 100), stable sort and opaque cursors. Times ISO UTC; money minor integer serialized as decimal string to avoid JS precision; prices decimal strings. No raw future bars or private keys in responses. OpenAPI and SDK generated after contract review and implementation.
Success {data, meta:{requestId,nextCursor?}}; failure {error:{code,message,fields?},meta:{requestId}}. HTTP 400 malformed, 401 unauthenticated, 403 not permitted, 404 not visible, 409 stale revision/idempotency mismatch/state, 422 semantic validation, 429 quota, 503 retryable dependency; 202 queued. Never return stack traces.
| Method/path | Request / outcome | Auth |
|---|---|---|
| GET /catalog/{courses,strategies,books} | q,skill,level,cursor → published summaries | public |
| GET /catalog/{kind}/{slug} | preview, access status | public |
| GET /me | profile, roles, entitlements (safe) | student |
| PATCH /me | displayName,locale, consent action via dedicated endpoint | owner |
| POST /me/consents | type,version,accept | owner |
| POST /me/privacy-requests | export/delete | owner |
| POST /enrollments | courseVersionId → enrollment | entitled |
| GET /lessons/{id} | authorized lesson blocks/media refs | entitled |
| PUT /lessons/{id}/progress | state, position → validated progress | owner |
| POST /quizzes/{id}/attempts | responses → score/feedback per policy | entitled |
| GET /books/{id}/chapters/{id} | blocks (entitlement on both IDs) | entitled |
| POST /media/{id}/access | short-lived URL (no arbitrary object key) | entitled |
| GET/POST /bookmarks, /notes | own list/create; PATCH/DELETE by ID | owner |
| GET /dashboard | metrics, denominators and evidence | owner |
| POST /checkout/orders | productId, idempotency key -> provider checkout info | student |
| GET /checkout/orders/{id} | pending/verified/refunded state | owner |
| POST /webhooks/razorpay | raw signed payload, dedup, durable receipt | provider |
| GET /challenges | filters, published metadata | public preview / entitled |
| POST /challenges/{id}/attempts | versionId → attempt+session, initial prefix | entitled |
| PATCH /attempts/{id}/draft | thesis, zones, choice, plan, expectedRevision | owner |
| POST /attempts/{id}/submit | frozen submission + revision → accepted | owner |
| POST /attempts/{id}/reveal | revision → advance allowed after submitted | owner |
| GET /attempts/{id}/score, /solution | state gated rubric/result + signed media | owner |
| POST /replays | scenarioId → session, visible prefix, cursor, revision | entitled |
| GET /replays/{id} | visible bars, orders, marked equity, state | owner |
| POST /replays/{id}/step | expectedRevision → next bar and fills | owner |
| POST /replays/{id}/orders | side/type/quantity/prices, expectedRevision, clientOrderId | owner |
| POST /replays/{id}/orders/{orderId}/cancel | revision → cancelled | owner |
| PUT /replays/{id}/annotations/{id} | type, anchors, revision | owner |
| POST /replays/{id}/reset | confirm → new session ID, no mutation to scored attempt | owner |
| GET/POST /journal | own entries; PATCH/DELETE by entry ID | owner |
| POST /backtests | ruleVersionId,datasetId,config → 202 job ID | entitled |
| GET /backtests/{id} | state, summary/result if completed | owner |
| POST /backtests/{id}/cancel | cancel request | owner |
| POST /assessments/{id}/attempts | eligibility checked → attempt | entitled |
| POST /assessment-attempts/{id}/submit | responses → pending/grade | owner |
| GET /credentials, /verify/{token} | own credential / public minimal status | owner/public |
| GET/POST /classes, /classes/{id}/register | approved list/registration | entitled |
| GET/POST /community/threads, /reports | pagination, validated moderated input | student (phase 4) |
| GET /leaderboards/{period} | opt-in aliased score | student (phase 4) |
| POST /tutor/messages | approved lesson context+query → bounded source-linked answer | entitled (phase 4) |
| POST /rules, GET /research/datasets | validate declarative AST, permitted metadata | entitled (phase 4) |
| GET/POST /admin/{courses,strategies,books,assets,scenarios,datasets,challenges,assessments,classes,products} | cursor / draft create (per-resource schema) | editor/admin by role |
| PATCH /admin/{kind}/{id}, POST /admin/{kind}/{id}/{review,publish,archive} | expected version, audit reason | editor/reviewer |
| POST /admin/assets/upload-intent | MIME, bytes, checksum → scoped signed upload; confirm scan | editor |
| GET /admin/users, /admin/reports, /admin/audit | redacted, paginated | permitted |
| POST /admin/users/{id}/{suspend,restore}, /admin/entitlements/{id}/revoke, /admin/certificates/{id}/revoke | reason and audit | admin |
Curly kind/action lists indicate route families, not arbitrary runtime reflection; explicit allowlist. Auth managed by Supabase SDK with server session validation, MFA for privileged access; no custom password endpoint.
## Example order
Request POST /replays/{id}/orders, header Idempotency-Key: unique client token, body {expectedRevision:7,clientOrderId:"uuid",side:"buy",type:"limit",quantity:10,limitPrice:"98.00",stopPrice:"95.00",targetPrice:"105.00"}. Response data {id:"uuid",state:"open",eligibleFromIndex:41,revision:8,reservedMinor:"98000"} (example fee zero). Order acknowledgments are not fills. Stale 409 returns current revision, no duplicate effect. Identical retries replay stored response even after revision advances; changed body conflicts. IDs scoped to user and linked resource at service and DB. Step response includes cursor, new bar only, events, balances and revision. No lookahead metadata from hidden range. Use bounded rate limits by account/IP and endpoint, signed URL expiry 5 minutes proposed, multipart media uploads direct only via scoped intent, sanitize rich content. Webhooks verify raw body signature and store event id before acknowledgement; reconcile out of order via verified provider state.
