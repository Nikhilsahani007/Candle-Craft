# Logical database schema
Proposed PostgreSQL; migrations to be created and exercised in Phase 1 onward. UUID primary keys unless noted, UTC timestamptz, foreign keys and not-null by default, created_at/updated_at, currency INR fixed-point minor units bigint; prices numeric(20,8) and instrument tick validation. Nullable fields explicitly marked ?. Public-facing slugs unique. Use enums/checks, unique indexes and proper on-delete policies, not unvalidated JSON for financial amounts.
## Identity / access
| Table | Key columns / constraints |
|---|---|
| profiles | id PK/FK auth.users, display_name, locale, adult_attested_at?, timezone, status active/suspended/deleted, public_alias? unique |
| user_roles | user_id FK, role student/editor/reviewer/admin/support, PK(user_id,role); server admin only |
| consent_events | id, user_id, document_type, version, accepted_at, withdrawn_at?; append-only |
| products | id, slug, type plan/book/class, title, active; amount_minor >=0, billing_interval? |
| orders | id, user_id, product_id, provider_order_id unique?, amount_minor, currency, status, idempotency_key unique per user |
| payment_events | provider + event_id PK, body_hash, order_id?, kind, processing_status, received_at; restricted |
| subscriptions | id, user_id, product_id, provider_subscription_id unique?, status, start_at, end_at?, cancelled_at? |
| entitlements | id, user_id, resource_type, resource_id, source_order_id?, source_subscription_id?, starts_at, ends_at?, revoked_at?; grant idempotency unique key |
## Learning and publishing
| Table | Key columns / constraints |
|---|---|
| courses | id, slug, title, stage 1..8, access_level free/premium, published_version_id? |
| course_versions | id, course_id, revision, status, reviewer_id?, published_at?, unique(course_id,revision) |
| modules | id, course_version_id, title, position; unique within version |
| lessons | id, module_id, stable_key, position, required, title; unique(module_id,position) |
| lesson_blocks | id, lesson_id, stable_key, type text/chart/video/book_link/quiz/assignment, payload validated JSON, position |
| assets | id, bucket, object_key unique, mime, checksum, rights_status, visibility, bytes, owner_id, caption_asset_id? |
| strategies | id, slug, access_level, published_version_id? |
| strategy_versions | id, strategy_id, revision, status, author_id, reviewer_id?, timeframe?, rules_json, invalidation, source_asset_id?, unique(strategy_id,revision) |
| books | id, slug, access_level, published_version_id? |
| book_versions | id, book_id, revision, status, reviewer_id?, pdf_asset_id? |
| chapters | id, book_version_id, stable_key, title, position |
| chapter_blocks | id, chapter_id, stable_key, type, payload, position |
| bookmarks | id, user_id, chapter_id, block_key; unique(user_id,chapter_id,block_key) |
| notes | id, user_id, chapter_id?, lesson_id?, block_key?, text; exactly one context |
| enrollments | user_id + course_version_id PK, enrolled_at, completed_at? |
| lesson_progress | user_id + lesson_id PK, status, viewed_seconds, completed_at? |
| quizzes | id, lesson_id?, assessment_version_id?, title, pass_score |
| quiz_questions | id, quiz_id, prompt, visible_options_json, points, position |
| quiz_answer_keys | question_id PK, solution_json, rationale; private schema |
| quiz_attempts | id, user_id, quiz_id, submitted_at?, score?, response_json, state |
## Market data / simulator
| Table | Key columns / constraints |
|---|---|
| data_licenses | id, provider, reference, permitted_uses, allowed_from/until?, minimum_lag_days, status, approved_by?, evidence_ref?; private |
| instruments | id, symbol, exchange, asset_type, tick_size, lot_size, currency, session_calendar_id?; synthetic explicitly labelled |
| datasets | id, instrument_id, source synthetic/licensed, license_id?, version, granularity_seconds, checksum, from_at, to_at, status; unique checksum/version; licensed requires approved license |
| candles | dataset_id + open_at PK, close_at, open, high, low, close, volume?; positive prices, high >= greatest(open,close,low), low <= least(open,close,high), close_at > open_at |
| scenarios | id, dataset_id, slug, start_index, decision_index, end_index, status; bounds validated; private |
| replay_sessions | id, user_id, scenario_id, mode free/challenge, attempt_id?, cursor_index, revision, state, initial_cash_minor, engine_version, fee_model, seed |
| sim_orders | id, session_id, client_order_id, side, type, quantity >0, limit_price?, stop_price?, target_price?, submitted_index, state; unique(session_id,client_order_id) |
| sim_fills | id, order_id, index, sequence, quantity, price, fee_minor, reason; unique(order_id,index,sequence) |
| sim_ledger | id, session_id, fill_id?, event_key, amount_minor signed, kind, created_at; unique(session_id,event_key), append-only |
| sim_positions | session_id + instrument_id PK, quantity >=0, average_cost, realized_pnl_minor; transactional projection |
| annotations | id, session_id, user_id, type, coordinates_json, revision; validate anchors at visible cursor |
| replay_events | session_id + revision PK, request_key unique per session, event_type, cursor_index, response_hash; append-only |
## Challenge / assessment
| Table | Key columns / constraints |
|---|---|
| challenges | id, slug, published_version_id?, difficulty, skill, access_level |
| challenge_versions | id, challenge_id, scenario_id, revision, prompt, scoring_version, status, solution_asset_id?; immutable published |
| challenge_rubrics | challenge_version_id PK, criteria_json, solution_json; private |
| attempts | id, user_id, challenge_version_id, state, started_at, submitted_at?, submission_json?, version; immutable after submit |
| attempt_scores | attempt_id PK, total, evidence_json, rubric_version, evaluator_version, reviewed_by? |
| skill_evidence | id, user_id, attempt_id, skill, score, weight, unique(attempt_id,skill) |
| journal_entries | id, user_id, session_id?, fill_id?, thesis, reflection, tags, private |
| strategy_rules | id, owner_id, version, validated_ast, checksum, created_at |
| backtest_jobs | id, user_id, rule_id, dataset_id, engine_version, input_json, state, lease_until?, requested_at, completed_at?, result_ref?, error_code? |
| assessments | id, slug, published_version_id? |
| assessment_versions | id, assessment_id, version, eligibility_json, pass_score, status |
| assessment_items | id, assessment_version_id, challenge_version_id? or quiz_id?, weight |
| assessment_attempts | id, user_id, assessment_version_id, score?, state, submitted_at? |
| certificates | id, user_id, assessment_attempt_id unique, verification_token unique, issued_at, revoked_at?, public_name_opt_in, content_hash |
## Later features
classes(id, educator_id, start_at, end_at, capacity, access_level, status, join_asset_id?); class_registrations(user_id,class_id PK,status,attendance_at?); posts(id, author_id, thread_id?, text, status); reports(id, reporter_id, post_id, reason,status); leaderboard_periods(id, period, rules_version); ranking_entries(period_id,user_id PK,score,opt_in); tutor_sessions(id,user_id,policy_version), tutor_messages(id,session_id,role,redacted_text,created_at); audit_events(id,actor_id?, action, resource, reference_id, redacted_diff, at, request_id). Private analytics event store with minimal event properties and retention.
## Relations / invariants
Auth user → profile → role/consent/enrollments/attempts/session/entitlements. Course → version → module → lesson → block/quiz. Scenario references immutable dataset; versioned challenge references scenario; attempt binds version and session; score binds frozen attempt. Orders → fills → ledger/position updates atomic. Published version pointers must refer to same owning record; assessment items exactly one kind. All ownership enforced using user_id from identity, never request field. Foreign key indexes, composite (user_id,status,date), candles(dataset_id,open_at), job(state,lease_until), unique slug and provider IDs; audit index (resource,at). Restrict cascades on financial/audit and published references; account deletion anonymizes retained records as legally required.
## Access and migrations
Private schemas for candles, rubrics/keys, billing events and audit; no direct client grants. Public safe projections only published and entitled. RLS select own progress/notes/attempts etc; client write only permitted notes/bookmarks with WITH CHECK; authoritative scores, rights, role, orders, ledger, entitlements server transaction. No future bars in client accessible views. Test anonymous/other-user/editor/admin grants and security-invoker views. Version controlled migrations, seeds synthetic, backfill and verify before drop; encrypted backups. This is a logical schema, not executed SQL; add DDL and constraints with migration tests.
