# Design Review — Maintenance Window Planner — round 1

## User and tasks

- **Primary user:** Maintenance planner who schedules shutdowns and maintenance windows. Works from an office desk on a desktop, coordinating maintenance timing with operations and production calendars.
- **Tasks evaluated:**
  1. Select a temperature time series (Tokyo / Sapporo / Naha) and wait for data to load.
  2. Set the **historical data horizon** to analyze and review the historical temperature chart.
  3. Read the **recommended suitable maintenance months** for planning.
- **Context:** Desktop-first per App-Brief; jp-demo temperature time series; planner has moderate CDF/Fusion familiarity; success = data-driven month recommendations within 10–25 °C maintenance range.

## Task walkthrough findings

- **Task 1 — Select temperature time series:** User reported a smooth walkthrough. Series picker label is clear; loading placeholder appears while catalog resolves. No stuck points reported.
- **Task 2 — Set horizon and review historical chart:** User reported a smooth walkthrough. Horizon start/end inputs are labeled; chart renders after fetch with loading affordance. No stuck points reported.
- **Task 3 — Read suitable maintenance months:** User reported a smooth walkthrough. Month pills display average temperature; insufficient-history and empty-month cases show Alert guidance. No stuck points reported.

## Scores

| Question | Score | Rationale | Improvement note |
| --- | --- | --- | --- |
| Q1 Aura consistency | 4 | Aura Card, Select, Input, Label, Alert, Loader across all panels; custom SVG chart uses 15 hard-coded hex values instead of Aura tokens | Migrate chart colors to Aura/CSS token variables |
| Q2 Navigation & hierarchy | 4 | Single-purpose linear flow; clear `h1` and section headings; no multi-route confusion on a one-page planner | Optional section anchors if more panels are added later |
| Q3 Labels & language | 5 | Specific labels ("Temperature time series", "Horizon start/end"); action-oriented copy; maintenance range explained in plain language | — |
| Q4 Feedback & validation | 5 | Loader on historical and analysis paths; Alert for errors, insufficient data, and empty months; `aria-live` on loading text | — |
| Q5 Clickability | 4 | Aura Select and date inputs are obviously interactive; month chips are display-only (appropriate); chart hover has no keyboard equivalent | Add keyboard-accessible chart inspection or document as visual-only |
| Q6 Error prevention | 5 | Read-only analysis app; no delete/submit/destructive actions; no confirmation dialogs required | — |
| Q7 Responsive | 4 | Desktop-intentional per App-Brief; `sm:` padding and two-column horizon grid; chart SVG scales via `viewBox` + `w-full` | Verify chart legibility on 13" laptop at narrow Fusion panel widths |
| Q8 Empty states | 5 | Every panel guides next step when unselected, loading, errored, or data-empty | — |
| Q9 Performance | 4 | ~179 KB gzipped JS bundle; React Query deduplication; bounded datapoint fetch | Consider route-level code splitting if bundle grows |
| Q10 Accessibility | 4 | Form labels wired; chart has `role="img"` + `aria-label`; alerts use semantic roles; no missing `alt` on images | Add keyboard support for chart tooltip; audit chart contrast against WCAG AA |

## Summary

- Average score: 4.4
- Quality level: Good — launch with minor fixes

## Must Fix (any score < 3)

None.

## Should Fix (any score 3 – 3.7)

None.

## Nice to Fix (any score 3.8 – 4.4)

- Replace hard-coded hex colors in `CdfStyleTemperatureChart.tsx` with Aura design tokens (Q1).
- Add keyboard-accessible chart data inspection or an equivalent screen-reader summary (Q5, Q10).
- Validate layout on narrow Fusion side-panel widths despite desktop-first intent (Q7).
- Monitor bundle size if additional chart or analytics features are added (Q9).
