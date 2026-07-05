# Research: Heat-Aware Maintenance Window Planner

**Feature**: [spec.md](./spec.md)  
**Date**: 2026-07-05

## R1 — Heat-risk tier split (moderate vs low)

**Decision**: Three tiers using daily max temperature vs historical calendar-week percentiles at the facility:
- **Low**: weekly peak daily max ≤ 75th percentile for that calendar week
- **Moderate**: weekly peak daily max > 75th and ≤ 90th percentile
- **Extreme**: weekly peak daily max > 90th percentile (per spec clarification)

**Rationale**: Spec locked extreme at 90th percentile; splitting the remainder at 75th gives planners a usable moderate band without extra user input.

**Alternatives considered**:
- Binary extreme/non-extreme only — rejected; FR-004 requires three levels
- Fixed Celsius bands — rejected in clarification (percentile-based)

---

## R2 — Scoring future weeks without weather forecast

**Decision**: For each calendar week in the planning horizon, compute heat risk using **historical same calendar-week data** from the prior 3+ years (daily max temps aggregated per week). Rank weeks in the horizon by ascending historical heat percentile.

**Rationale**: Spec excludes forecasting; comparing week 28 of 2026 to historical weeks 28 from 2022–2025 is standard climatological practice for maintenance planning demos.

**Alternatives considered**:
- Raw forward dates with no baseline — rejected; no temperature data for future dates
- Monthly instead of weekly baselines — rejected; conflicts with calendar-week granularity

---

## R3 — Week boundary definition

**Decision**: Calendar weeks are **Monday 00:00 through Sunday 23:59** in the facility's local timezone (default **Asia/Tokyo** for jp-demo until Facility view exposes timezone).

**Rationale**: Aligns with clarification (Mon–Sun) and Japanese demo context.

**Alternatives considered**:
- ISO week (Monday) with UTC — rejected for planner-facing date labels in local time
- Sunday-start weeks — rejected per clarification

---

## R4 — CDF data access pattern

**Decision**:
1. **Facilities**: `instances.list` (or `instances.query`) on the **Facility** view — dynamic list, no hardcoded count
2. **Temperature link**: Facility view property storing time series external ID (or relationship) — exact property name discovered in jp-demo during implementation spike
3. **Temperature history**: Cognite SDK `timeseries.datapoints.retrieve` with `aggregates: 'max'`, `granularity: '1d'`, covering ≥3 years before horizon end

**Rationale**: Matches Flows constitution (SDK-only CDF access), read-only scope, and dm-limits guidance (aggregates server-side, bounded date ranges).

**Alternatives considered**:
- Raw datapoints without daily max aggregate — rejected; unnecessary payload size
- Hardcoded three facilities — rejected in clarification

---

## R5 — jp-demo CDF identity discovery

**Decision**: Implementation **Task 0.1** runs a one-time discovery in Fusion (Data Models UI or SDK introspection) and commits resolved IDs to `src/features/heat-window-planner/config/cdf-bindings.ts` (space, view external ID/version, temperature series property name). Until discovery completes, use mock bindings in tests.

**Rationale**: Plan cannot invent external IDs; discovery is a gated first task with documented output.

**Alternatives considered**:
- Environment variables only — rejected; harder to test and review
- Inline in service without config file — rejected; violates narrow config surface

---

## R6 — Host-synced UI state

**Decision**: Persist in `syncInternalState`:
```json
{
  "selectedFacilityExternalId": "string | null",
  "horizonStart": "ISO date",
  "horizonEnd": "ISO date",
  "proposedDate": "ISO date | null",
  "comparisonWeekKeys": ["string"]
}
```
Default horizon: today → today + 12 months on first load.

**Rationale**: Constitution §2 — facility, horizon, and comparison selections must survive reload/share.

**Alternatives considered**:
- `useState` in view — rejected for host-synced fields

---

## R7 — UI component mapping (Aura)

**Decision**: Use Aura `Select`/`Combobox` for facility, date inputs via Aura form primitives, `Card` + `Badge` for recommendations, `Alert` for warnings and insufficient-data states, `DataTable` or stacked `Card` list for comparison.

**Rationale**: Constitution §1 — Aura first.

**Alternatives considered**:
- Custom CSS calendar heatmap for v1 — deferred to P3+ enhancement

---

## R8 — Data gap handling

**Decision**: Block recommendations when `<3 years` of daily max data; if gaps exceed **10%** of days in the 3-year window, show warning but allow analysis if 3-year span is met (document gap % in UI).

**Rationale**: Balances FR-008 strict minimum with edge case for partial gaps.

**Alternatives considered**:
- Fail on any single missing day — rejected; too brittle for real CDF data
