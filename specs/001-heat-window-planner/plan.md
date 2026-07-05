# Implementation Plan: Heat-Aware Maintenance Window Planner

**Branch**: `001-heat-window-planner` | **Date**: 2026-07-05 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/001-heat-window-planner/spec.md`

## Summary

Replace the starter welcome screen with a **heat-aware maintenance window planner** for jp-demo maintenance planners. The app reads **Facility view instances** and linked **temperature time series** from CDF, classifies **Mon–Sun calendar weeks** using **90th-percentile daily max** thresholds, surfaces **ranked recommendations** over a default **12-month** horizon, **warns** on extreme-heat proposed dates, and supports **multi-week comparison** (P3).

Technical approach: Flows React app with **ViewModel + injected services**, **TanStack Query** for async CDF reads, **pure heat-analysis utilities**, **host-synced planner state**, and **Aura** UI components.

## Technical Context

**Language/Version**: TypeScript 5.x, Node ≥20.19  
**Primary Dependencies**: React 18, Vite 7, `@cognite/app-sdk`, `@cognite/sdk`, `@cognite/aura`, `@tanstack/react-query`, Vitest  
**Storage**: CDF read-only (Facility DM instances + temperature time series datapoints); no app-local persistence beyond Fusion URL state  
**Testing**: Vitest + React Testing Library; unit tests for heat math; integration tests for view model + service contracts  
**Target Platform**: Fusion iframe (desktop), jp-demo / cog-japan  
**Project Type**: Flows single-page web application  
**Performance Goals**: Recommendations visible within **2 minutes** of facility selection (SC-001); single facility analysis completes in **<10s** on demo data  
**Constraints**: Read-only CDF; 3-year minimum history; server-side TS aggregates; host-synced selection state  
**Scale/Scope**: ~3 facilities initially, unbounded list; ~52 weeks per horizon; 3+ years × 365 daily points per analysis

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Notes |
|------|--------|-------|
| Spec-driven (`specs/001-.../spec.md`) | ✅ Pass | Spec + clarifications complete |
| Aura UI components | ✅ Pass | See research R7 |
| Host `syncInternalState` for durable UI | ✅ Pass | See research R6 |
| Dependency injection + service interfaces | ✅ Pass | `*Service.ts` interfaces per feature |
| ViewModel pattern (no `useState` in VM) | ✅ Pass | `PlannerStateProvider` + `useHeatWindowPlannerViewModel` |
| Test-first for non-trivial logic | ✅ Pass | Tests for `heat-risk.ts`, services, view model |
| No `any` / no unsafe casts | ✅ Pass | Type guards for API responses |
| CDF via Cognite SDK only | ✅ Pass | No raw `fetch` to CDF |
| CDF data documented in spec/data-model | ✅ Pass | `data-model.md` updated in this plan |

**Post-design re-check**: ✅ All gates satisfied. No complexity tracking entries required.

## Project Structure

### Documentation (this feature)

```text
specs/001-heat-window-planner/
├── plan.md              # This file
├── research.md          # Phase 0 decisions
├── data-model.md        # CDF + app domain model
├── quickstart.md        # Dev validation guide
├── contracts/           # Service + UI state contracts
│   ├── heat-window-services.md
│   └── planner-host-state.schema.json
├── checklists/
│   └── requirements.md
└── tasks.md             # Created by /speckit.tasks (next step)
```

### Source Code (repository root)

```text
src/
├── features/
│   └── heat-window-planner/
│       ├── config/
│       │   └── cdf-bindings.ts          # jp-demo Facility view + property IDs (discovered)
│       ├── components/
│       │   ├── PlannerPage.tsx
│       │   ├── FacilityPicker.tsx
│       │   ├── HorizonPicker.tsx
│       │   ├── RecommendationsPanel.tsx
│       │   ├── ProposedDatePanel.tsx
│       │   └── WindowComparisonPanel.tsx
│       ├── hooks/
│       │   ├── PlannerStateProvider.tsx
│       │   ├── usePlannerState.ts
│       │   └── useHeatWindowPlannerViewModel.ts
│       ├── services/
│       │   ├── FacilityService.ts
│       │   ├── CdfFacilityService.ts
│       │   ├── TemperatureService.ts
│       │   ├── CdfTemperatureService.ts
│       │   └── HeatWindowAnalysisService.ts
│       ├── types/
│       │   └── heat-window.ts
│       └── utils/
│           ├── heat-risk.ts
│           └── calendar-week.ts
├── __mocks__/
│   └── heat-window.fixtures.ts
├── App.tsx                              # Render PlannerPage instead of welcome checklist
└── main.tsx
```

**Structure Decision**: Single Flows app with one feature module under `src/features/heat-window-planner/`. Shared app shell (`App.tsx`, auth) stays at root; feature is self-contained for testing and future extraction.

## Implementation Phases

### Phase 0 — CDF discovery spike (blocking)

1. In jp-demo Fusion, locate **Facility** view: space, external ID, version, container, temperature series link property
2. Record three site instances and their temperature time series external IDs
3. Verify ≥3 years of daily data per site
4. Commit `cdf-bindings.ts` with resolved constants

**Exit criteria**: All three demo facilities return temperature daily max for 3-year window via SDK script or manual verification.

### Phase 1 — Core analysis (P1 user story)

1. Pure utilities: `calendar-week.ts`, `heat-risk.ts` (percentiles, tier classification, week ranking)
2. `HeatWindowAnalysisService` orchestrating temperature fetch + ranking
3. `CdfFacilityService`, `CdfTemperatureService`
4. `PlannerStateProvider` + host sync in view model
5. UI: facility picker, horizon picker, recommendations panel with loading/error/insufficient-data states
6. Unit + integration tests for P1 acceptance scenarios

**Exit criteria**: User Story 1 acceptance scenarios pass against jp-demo (or fixtures mirroring discovered bindings).

### Phase 2 — Proposed date warning (P2)

1. Proposed date input panel
2. Week-level warning + plain-language explanation + alternative suggestion
3. Tests for SC-002, SC-005

**Exit criteria**: User Story 2 acceptance scenarios pass.

### Phase 3 — Comparison view (P3)

1. Add/remove weeks to comparison list (host-synced `comparisonWeekKeys`)
2. Side-by-side comparison panel
3. Tests for User Story 3

**Exit criteria**: User Story 3 acceptance scenarios pass.

### Phase 4 — Replace starter UI

1. Swap `App.tsx` welcome checklist for `PlannerPage`
2. Update `App.test.tsx` for planner shell
3. Update feature `spec.md` if any behavior drift during build

## Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| Facility view IDs unknown | Phase 0 discovery task; mocks until complete |
| Temperature series not linked on view | Fallback: config map `facilityExternalId → timeSeriesExternalId` in bindings file |
| Sparse historical data | FR-008 blocking + gap % warning (research R8) |
| Future weeks have no “real” temperature | Historical same-week climatology (research R2) |

## Complexity Tracking

> No constitution violations requiring justification.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
