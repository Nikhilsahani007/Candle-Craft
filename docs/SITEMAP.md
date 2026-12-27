# Sitemap and navigation
| Audience | Route | Phase / purpose |
|---|---|---|
| Public | / | 1 academy landing; current site remains on main |
| Public | /about, /how-it-works, /pricing, /faq, /contact | 1 |
| Public | /courses, /courses/[slug], /strategies, /strategies/[slug], /books, /books/[slug] | 1 published previews |
| Public | /legal/terms, /legal/privacy, /legal/risk, /legal/refund, /legal/data | 1 |
| Public | /auth/sign-in, /auth/sign-up, /auth/verify, /auth/reset | 1 |
| Student | /learn/[course]/[lesson], /learn/[course] | 1 structured learning |
| Student | /reader/[book]/[chapter] | 1 reader |
| Student | /dashboard, /account, /account/billing, /account/privacy | 1 basic progress, 2 expanded metrics |
| Student | /checkout/[product], /checkout/status/[order] | 1 test first |
| Student | /lab, /lab/[session] | 2 replay terminal |
| Student | /challenges, /challenges/daily, /challenges/[slug], /attempts/[id], /attempts/[id]/solution | 2 |
| Student | /journal, /journal/[id], /backtest, /backtest/[job] | 3 |
| Student | /assessments, /assessments/[slug], /credentials | 3 |
| Public | /verify/[token] | 3 minimal certificate verification |
| Student | /community, /community/[thread], /leaderboard, /competitions, /classes, /classes/[id] | 4 |
| Student | /tutor, /builder, /research | 4 |
| Admin | /admin, /admin/courses, /admin/lessons, /admin/strategies, /admin/books, /admin/assets, /admin/reviews | 1 |
| Admin | /admin/users, /admin/products, /admin/payments, /admin/entitlements, /admin/audit, /admin/reports | 1 |
| Admin | /admin/datasets, /admin/scenarios, /admin/challenges, /admin/rubrics | 2 |
| Admin | /admin/assessments, /admin/certificates, /admin/jobs | 3 |
| Admin | /admin/classes, /admin/community, /admin/tutor, /admin/leaderboard | 4 (class schedule draft earlier) |
Top public nav Learn, Strategies, Books, Practice preview, Pricing; account CTA. Student nav Home, Learn, Practice, Library, Journal (when enabled), profile. Lab has focused workspace: symbol/data kind, timeframe/replay top, chart center, order ticket/right and positions/history below; on mobile tabs and persistent replay controls. Admin separate sidebar by permission. Breadcrumbs on detail routes; stable slug and redirect after rename; no protected payload prefetch for guests. 404, 403, unavailable feature, payment pending, offline and error boundaries. Show future features only as clearly labeled roadmap, not interactive dead links.
