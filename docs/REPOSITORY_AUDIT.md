# Repository audit
## Baseline
Repository Nikhilsahani007/Candle-Craft. Both main and develop/interactive-trading-academy at 99b1e029fee9e5a3daef82483ee0bd4debe00876 on inspection. Source-only audit, not a live browser or deployment test. Other Claude branches are outside scope.
| File | Finding |
|---|---|
| README.md | Project title only. |
| vercel.json | No framework, install or build command; outputDirectory coming-soon. Preserve. |
| coming-soon/index.html | Brand, navigation, practice widget, decision matrix, eight-stage curriculum, phase outline, bookshelf, FAQ, education disclaimer. Canonical URL candle-craft-three.vercel.app. |
| coming-soon/practice.js | Three synthetic OHLC fixtures: false breakout, sweep, failed retest. Choice-based feedback, 380ms candle reveal, reduced-motion handling, ResizeObserver. |
| coming-soon/style.css | Anek Latin self-host, warm yellow #f7b32b, charcoal #1f1a17, teal #0b5157, red #c93a22; responsive CSS, focus and skip link. |
| assets | favicon.svg, share.png, fonts with OFL.txt. |
| other | .gitattributes; no application manifest, backend, database, CI or tests on this branch. |

## Findings and priority
- Critical for scored practice: full future fixtures and answers are shipped to browser; chart scaling uses all bars (future range exposure). Keep existing public demo as illustrative only; new engine server-side, visible-only bounds and immutable submission.
- High: predetermined outcomes are not simulated fills or proof of strategy effectiveness. Feedback sometimes implies stop guarantees or that wick proves stop executions; author review should distinguish illustrative assumptions from market evidence, gaps and slippage.
- High: no authentication, RBAC, entitlements, content lifecycle, analytics, data-rights policy or reliable trade accounting. Introduce incremental modules.
- High: current deployment config targets static site only; use separate academy preview deployment and independent credentials; don't change production until approved cutover.
- Medium: no documented test suite, a11y chart data table or screen-reader announcement verified; audit keyboard, responsive rendering, contrast, reduced motion. Existing SVG role/skip link a good starting point.
- Medium: bookshelf titles and 45-minute strategy advertised but assets/rules not present in repo; verify owner-approved source and rights prior to ingestion, do not invent proprietary rules.
- Medium: no waitlist or analytics verified. Avoid collecting PII until consent and data handling defined.
- Positive: unusually clear learning-first position and a losing-but-disciplined example; preserve these. Do not copy another platform's UI.
## Audit exit
Phase 0 adds Markdown only; no current source, config, binary or deployment changed. Runtime, production accessibility, Vercel account settings and external service accounts not tested. Phase 1 issue: verify actual preview and record baseline performance/screenshots before build.
