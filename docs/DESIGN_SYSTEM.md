# Design system proposal
Identity: CandleCraft, Learn. Practice. Analyse. Master. Preserve warm amber/teal brand from existing static site; original educational interface, not a visual replica of any coding or trading platform.
| Token | Light | Dark terminal |
|---|---|---|
| background | #FAF8F4 | #101820 |
| surface | #FFFFFF | #17242D |
| text | #1F1A17 | #F4F7F9 |
| muted | #5E5A55 | #A9B7C2 |
| primary | #0B5157 | #7CD6CF |
| accent | #F7B32B | #F7B32B |
| positive candle | #0B766E | #42C7A5 |
| negative candle | #C93A22 | #FF777A |
| border | #D9D2C8 | #35444E |
Verify contrast pairs; amber on dark ink preferred, avoid white text on yellow; status not color alone. Use Anek Latin for headings if license retained, system sans body, tabular monospace for numbers. Hindi-compatible fallback and readable Devanagari. Type scale 12 metadata, 14 labels, 16 body, 20 subheading, 28 section, 40–64 marketing only. 4/8px spacing scale; radius 6/12/20; 44px target controls; focus ring 3px, responsive max width 1200–1440, 16px mobile gutters.
## Screen priorities
- Landing: bold value proposition, genuine interactive synthetic demo, clear free CTA and transparent roadmap. No invented testimonials, revenue claims or fake counters.
- Academy: progress and next lesson, module sidebar, video with captions, written explanation and worked chart, action at end; content width 65–80ch.
- Challenge library: filter difficulty/skill/status, search, sorting, readable metadata, solved/not attempted; one challenge per row/card. Attempt view prompt + chart + reasoning + assessment state. Before/after reveal visually distinct, no result preview until submission.
- Terminal: data label persistent, INR virtual balance (not real money), compact chart toolbar, visible cursor, play/pause/step, accessible OHLC table, annotations list, order ticket with estimated risk and simulation caveats, fills/history, reset confirmation. Mobile chart full width; ticket bottom sheet/tab; no hover-only.
- Reader: chapter contents, progress, book marks/notes, accessible diagrams, transcript and text alternatives, theme/font size.
- Dashboard: next action, completed/total, skill sample size, progress bars, no profit leaderboard; show metrics definitions.
- Admin: table, filters, permissions, draft vs published versions, review side panel, actionable validation, audit trail, confirm destructive actions.
## Components and behavior
Buttons primary/secondary/destructive/text with loading and disabled reason; form fields label/help/error and native keyboard; dialog focus trap/restore and ESC; notice risk/info/success; table pagination/empty; charts with color plus labels, keyboard step, data table. Skeleton stable size. Motion 120–220ms feedback, 250–400ms section, no autoplay audio, honor prefers-reduced-motion. Text and controls must have function; illustrations and animated lessons support the concept, not decoration. Responsive checks at 320/375/768/1024/1440. Figma/wireframes and visual design owner review pending.
