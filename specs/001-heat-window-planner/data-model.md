# Data Model: Heat-Aware Maintenance Window Planner

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)  
**Updated**: 2026-07-05

This document covers **application domain types** and **CDF resources**. CDF external IDs marked `TBD` are resolved in Phase 0 (`src/features/heat-window-planner/config/cdf-bindings.ts`).

---

## Application Domain

### FacilitySummary

| Field | Type | Description |
|-------|------|-------------|
| `externalId` | string | CDF instance external ID |
| `name` | string | Display name |
| `temperatureTimeSeriesExternalId` | string | Linked TS for daily max analysis |

### PlanningHorizon

| Field | Type | Description |
|-------|------|-------------|
| `start` | ISO date string | Inclusive start (default: today) |
| `end` | ISO date string | Inclusive end (default: today + 12 months) |

### CalendarWeekWindow

| Field | Type | Description |
|-------|------|-------------|
| `weekKey` | string | Stable id e.g. `2026-W28` |
| `start` | ISO date | Monday |
| `end` | ISO date | Sunday |
| `peakDailyMaxCelsius` | number \| null | Max of daily max temps in horizon week (climatology) |
| `historicalPercentile` | number \| null | Percentile vs same calendar week across 3y+ history |
| `heatRisk` | `'low' \| 'moderate' \| 'extreme'` | Tier per research R1 |
| `explanation` | string | Plain-language reason |

### WindowRecommendation

Extends `CalendarWeekWindow` with:

| Field | Type | Description |
|-------|------|-------------|
| `rank` | number | 1 = lowest heat risk in horizon |

### ProposedDateAssessment

| Field | Type | Description |
|-------|------|-------------|
| `proposedDate` | ISO date | Planner-selected date |
| `containingWeek` | CalendarWeekWindow | Week block for date |
| `warningLevel` | `'none' \| 'extreme'` | Per FR-005 |
| `alternatives` | WindowRecommendation[] | ≥1 lower-heat week when extreme |

### DataQualityReport

| Field | Type | Description |
|-------|------|-------------|
| `yearsAvailable` | number | Span of temperature history |
| `gapPercent` | number | Missing days in 3-year window |
| `canRecommend` | boolean | `yearsAvailable >= 3` |
| `message` | string | User-facing explanation when blocked |

---

## CDF Resources (jp-demo)

### Spaces

| Space | Purpose | Status |
|-------|---------|--------|
| `jp-demo` (expected) | Facility view instances | Run `npm run discover:cdf` to confirm |

### Data Models Used

| Data Model | Space | Version | Role |
|------------|-------|---------|------|
| TBD | `jp-demo` (expected) | TBD | read |

### Views

#### Facility (`Facility`)

- **Space**: `jp-demo` (expected — confirm via discovery script)
- **Container**: TBD
- **Role**: read

| Property | Type | Usage |
|----------|------|-------|
| `name` | text | Display in facility picker |
| `externalId` | text | Instance identity |
| `temperature` | direct relation → CogniteTimeSeries | Site temperature time series (default binding) |

**Query**: `instances.list` with view filter — no instance cap; list grows as facilities added.

**Discovery**: `npm run discover:cdf` with `CDF_ACCESS_TOKEN` from Fusion. Until `facilityView.space` is set in `cdf-bindings.ts`, the app uses `demoFacilities` for local development.

### Temperature time series (jp-demo)

| Resource | Role | Configuration |
|----------|------|---------------|
| Up to N temperature time series | read | `cdf-bindings.ts` → `temperatureSeries[]` with `name` + `externalId` |
| Per-series daily max history | read | `datapoints.retrieve` with `aggregates: 'max'`, `granularity: '1d'`, 3+ year range |

Series are **not** required to be linked to assets. Add or remove entries in `cdf-bindings.ts` when jp-demo data changes.

---

## Validation Rules

| Rule | Source |
|------|--------|
| `yearsAvailable >= 3` before recommendations | FR-008, clarification Q5 |
| `heatRisk === 'extreme'` when weekly peak > P90 | FR-004 |
| `heatRisk === 'moderate'` when P75 < peak ≤ P90 | research R1 |
| `heatRisk === 'low'` when peak ≤ P75 | research R1 |
| Horizon defaults to 12 months forward | FR-002 |

---

## Open Questions (implementation)

1. Confirm Facility view space/version in jp-demo via `npm run discover:cdf`
2. Confirm temperature property name (`temperature` direct relation vs string external ID)
3. Confirm all three sites have ≥3 years of daily data
4. Facility local timezone property (else default `Asia/Tokyo`)
