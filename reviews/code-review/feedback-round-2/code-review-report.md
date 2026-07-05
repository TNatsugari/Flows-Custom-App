# Maintenance Window Planner — Flows code review

This document is the platform review for Maintenance Window Planner, conducted as part of the Cognite Flows app certification process.

## What this review covers

- **Protect the user and the customer** — no known bugs, correct SDK usage, healthy dependencies, adequate test coverage, and a clean codebase.
- **Protect Cognite services** — efficient DMS query patterns, server-side filtering, bounded pagination, and graceful rate-limit handling.
- **Protect the brand** — UI consistency with the Aura design system.

Scores are 1–5. A score of 1–2 on any criterion blocks approval. Score 3 is acceptable with tracked follow-up. Scores 4–5 are good.

## Path to approval

This review found **0 must-fix item(s)** that block approval. A small set of should-fix and nice-to-fix items remain for polish. Proceed to `flows-design-review`.

---

## Review details

### Summary

Round 2 confirms the fixes from round 1: dead UI and state paths are removed, line coverage exceeds the 80% gate (84.93%), CDF access remains SDK-only with bounded 429 retry, and dependencies are clean with zero audit vulnerabilities. The app follows Flows patterns (host-synced state, context DI, interface services, ViewModel). No blocking issues remain; optional follow-ups cover an unused service API surface, branch-coverage gaps in chart utilities, and spec drift.

### Reviewed commit

`5909c1450e612b1e899604520206375588ca9076`

### Test coverage

- **Framework:** Vitest
- **Tests run:** 52 passed, 0 failed, 0 skipped
- **Coverage:** Statements: 85.44% | Branches: 74.65% | Functions: 89.13% | **Lines: 84.93%**
- **Notable gaps:** `line-chart.ts` branch paths (72% lines), chart hover handlers in `CdfStyleTemperatureChart.tsx` (70% lines), `assessProposedDate` throw branch when date outside horizon (line 63)

### Package & security summary

- **Total packages:** 5 dependencies, 24 devDependencies (775 transitive per audit metadata)
- **Health:** 11 pass, 0 warn, 0 fail
- **Vulnerabilities:** 0 critical, 0 high, 0 moderate, 0 low
- Full details: see `review-packages.md`

### Scores

| Area | Criterion | Score | Notes |
| ---- | --------- | ----- | ----- |
| User & customer | 1.1 Known bugs | 4 | Core flow solid; `assessProposedDate` extreme classification unlikely via climatology scoring in production |
| User & customer | 1.2 CDF via SDK | 5 | `datapoints.retrieve` and `timeseries.retrieve` only |
| User & customer | 1.3 Packages | 5 | Aura 0.3.2; no CVEs; lean dependency set |
| User & customer | 1.4 Tests & coverage | 4 | **84.93% lines**; 52 tests; minor branch gaps in chart utils |
| User & customer | 1.5 Dead code | 4 | Orphan UI removed; `assessProposedDate` service API unused from app |
| User & customer | 1.6 Patterns & testability | 4 | Context DI + interfaces + ViewModel; one justified `vi.mock` for config |
| Cognite services | 2.1 DMS query patterns | N/A | Time series datapoints only; no DMS instances/views |
| Cognite services | 2.2 Server-side filter | 5 | Daily `max` aggregate with `granularity: 1d` |
| Cognite services | 2.3 Limits & pages | 4 | `limit: 10_000` on datapoints; horizon up to ~4 years daily |
| Cognite services | 2.4 Call rate | 4 | React Query caches; fetches on series/horizon change only |
| Cognite services | 2.5 429 backoff | 4 | `retry-with-backoff.ts` with jitter + Retry-After in `CdfTemperatureService` |
| Brand | 3.1 Aura | 4 | Aura shell/forms/select; custom SVG charts align reasonably |

### Must fix before deploy

None.

### Should fix before deploy

- [ ] Remove or expose `HeatWindowAnalysisService.assessProposedDate` — `HeatWindowAnalysisService.ts:52` — **1.5**
- [ ] Add tests for chart hover/tooltip branches — `CdfStyleTemperatureChart.tsx:96-102` — **1.4**
- [ ] Sync `specs/001-heat-window-planner/spec.md` with time-series model, 2-year minimum, and fixed horizon defaults — **1.1**

### Nice to fix before deploy

- [ ] Raise branch coverage in `line-chart.ts` (edge ticks, highlight rects) — `line-chart.ts` — **1.4**
- [ ] Add dedicated unit test for `TemperatureSeriesPicker` empty-config message — `TemperatureSeriesPicker.tsx` — **1.4**
- [ ] Consider paginating datapoints when horizon × daily points approaches the 10k limit — `CdfTemperatureService.ts:16` — **2.3**

## Summary

- Must Fix open: 0
- Should Fix open: 3
- Nice Fix open: 3
