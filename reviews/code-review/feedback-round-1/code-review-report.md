# Maintenance Window Planner — Flows code review

This document is the platform review for Maintenance Window Planner, conducted as part of the Cognite Flows app certification process.

## What this review covers

- **Protect the user and the customer** — no known bugs, correct SDK usage, healthy dependencies, adequate test coverage, and a clean codebase.
- **Protect Cognite services** — efficient DMS query patterns, server-side filtering, bounded pagination, and graceful rate-limit handling.
- **Protect the brand** — UI consistency with the Aura design system.

Scores are 1–5. A score of 1–2 on any criterion blocks approval. Score 3 is acceptable with tracked follow-up. Scores 4–5 are good.

## Path to approval

This review found **2 must-fix item(s)** that block approval. Several should-fix items cover test gaps, dead feature paths, and throttling. Once the must-fix items are addressed, re-run `flows-code-review`.

---

## Review details

### Summary

The app is well-structured for a Flows certification candidate: CDF access goes through `@cognite/sdk`, services use narrow interfaces with context-based DI, and the ViewModel pattern is applied consistently. Tests pass (32/32) and `npm audit` reports zero vulnerabilities. Two issues block approval: **overall line coverage is 74.4% (below the 80% gate)**, and **significant dead/orphan code** remains after recent UI simplification (`ProposedDatePanel`, comparison flow, `horizon-timeline` module, unused `lib/utils.ts`).

### Reviewed commit

`5909c1450e612b1e899604520206375588ca9076`

### Test coverage

- **Framework:** Vitest
- **Tests run:** 32 passed, 0 failed, 0 skipped
- **Coverage:** Statements: 74.68% | Branches: 56.89% | Functions: 73.02% | **Lines: 74.37%**
- **Notable gaps:** `CdfTemperatureService.ts` (0% lines), `HeatWindowAnalysisService.assessProposedDate` branches, `PlannerStateProvider` parse fallbacks, chart components (`CdfStyleTemperatureChart`, `HistoricalTemperatureChart`), `HorizonPicker`, `PlannerPage`

### Package & security summary

- **Total packages:** 6 dependencies, 24 devDependencies (775 transitive per audit metadata)
- **Health:** 9 pass, 3 warn, 0 fail
- **Vulnerabilities:** 0 critical, 0 high, 0 moderate, 0 low
- Full details: see `review-packages.md`

### Scores

| Area | Criterion | Score | Notes |
| ---- | --------- | ----- | ----- |
| User & customer | 1.1 Known bugs | 4 | Core planner flow works; dead comparison/assess paths could confuse maintainers |
| User & customer | 1.2 CDF via SDK | 5 | `datapoints.retrieve` and `timeseries.retrieve` only; no raw CDF HTTP |
| User & customer | 1.3 Packages | 5 | No CVEs; production deps current on React 18 / SDK 10 |
| User & customer | 1.4 Tests & coverage | 2 | Tooling works; **74.37% lines < 80%** hard gate |
| User & customer | 1.5 Dead code | 2 | Orphan components, unused utils module, unreachable comparison feature |
| User & customer | 1.6 Patterns & testability | 4 | Context DI + interface services + ViewModel; minor dead VM surface |
| Cognite services | 2.1 DMS query patterns | N/A | App reads time series datapoints only; no DMS instances/views |
| Cognite services | 2.2 Server-side filter | 5 | Daily `max` aggregate with `granularity: 1d` server-side |
| Cognite services | 2.3 Limits & pages | 4 | `limit: 10_000` on datapoints; horizon up to ~4 years daily |
| Cognite services | 2.4 Call rate | 4 | React Query caches; 2 queries per series/horizon change |
| Cognite services | 2.5 429 backoff | 3 | No explicit backoff/jitter on SDK throttling |
| Brand | 3.1 Aura | 4 | Aura for shell/forms; custom SVG charts align reasonably |

### Must fix before deploy

- [ ] Raise overall **line coverage to ≥ 80%** — `vitest.config.ts` / `src/` — **1.4**
  _Impact:_ Certification gate fails; refactors to temperature parsing and analysis can ship without automated detection of regressions.

- [ ] Remove **orphan and unreachable production code** — `ProposedDatePanel.tsx`, `WindowComparisonPanel.tsx` (+ related ViewModel state: `proposedDate`, `assessMutation`, `comparisonWeekKeys`, `toggleComparisonWeek`), `horizon-timeline.ts`, unused `src/lib/utils.ts`, and unused deps (`@tabler/icons-react`, `clsx`, `tailwind-merge` if still unused) — **1.5**
  _Impact:_ Dead UI and state mislead reviewers and future contributors; inflates maintenance cost and hides the real user flow.

### Should fix before deploy

- [ ] Add unit tests for `CdfTemperatureService` (SDK response shapes via `parseDailyMaxDatapoints` integration) — `src/features/heat-window-planner/services/CdfTemperatureService.ts` — **1.4**
- [ ] Add tests for `HeatWindowAnalysisService.assessProposedDate` (too cold / too hot / extreme paths) — `HeatWindowAnalysisService.ts` — **1.4**
- [ ] Add component tests for `HistoricalTemperatureChart` and `CdfStyleTemperatureChart` (empty, loading, with points) — **1.4**
- [ ] Test `PlannerStateProvider` `parsePlannerHostState` legacy `selectedFacilityExternalId` migration — `PlannerStateProvider.tsx` — **1.4**
- [ ] Implement bounded retry with exponential backoff + jitter for rate-limited SDK errors — temperature fetch path — **2.5**
- [ ] Remove or test `firstDayInHorizonForMonth` if month chips stay display-only — `suitable-maintenance-months.ts` — **1.5**

### Nice to fix before deploy

- [ ] Bump `@cognite/aura` from 0.2.0 to latest 0.3.x when compatible — `package.json` — **1.3**
- [ ] Add `PlannerPage` smoke integration test covering full happy path — `PlannerPage.tsx` — **1.4**
- [ ] Document why horizon defaults to 2022–2026 in `cdf-bindings.ts` or spec — **1.1**

## Summary

- Must Fix open: 2
- Should Fix open: 6
- Nice Fix open: 3
