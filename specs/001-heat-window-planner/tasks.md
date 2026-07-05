# Tasks: Heat-Aware Maintenance Window Planner

**Input**: Design documents from `/specs/001-heat-window-planner/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included per project constitution (test-first for services, utilities, view model, and components).

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story label ([US1], [US2], [US3])

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Feature module scaffold and shared types

- [ ] T001 Create feature directory tree under `src/features/heat-window-planner/` per `specs/001-heat-window-planner/plan.md`
- [ ] T002 [P] Add domain types in `src/features/heat-window-planner/types/heat-window.ts` from `specs/001-heat-window-planner/data-model.md`
- [ ] T003 [P] Add shared test fixtures in `src/__mocks__/heat-window.fixtures.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: CDF bindings, pure analysis logic, services, and shared state — **MUST complete before user stories**

**⚠️ CRITICAL**: No user story UI work until T004–T018 are done

- [ ] T004 Discover jp-demo Facility view + temperature time series IDs; populate `src/features/heat-window-planner/config/cdf-bindings.ts`
- [ ] T005 [P] Update resolved CDF external IDs in `specs/001-heat-window-planner/data-model.md`
- [ ] T006 [P] Implement Mon–Sun week helpers in `src/features/heat-window-planner/utils/calendar-week.ts`
- [ ] T007 [P] Implement percentile + heat-tier logic in `src/features/heat-window-planner/utils/heat-risk.ts` (research R1)
- [ ] T008 [P] Add unit tests in `src/features/heat-window-planner/utils/calendar-week.test.ts`
- [ ] T009 [P] Add unit tests in `src/features/heat-window-planner/utils/heat-risk.test.ts`
- [ ] T010 [P] Define `FacilityService` interface in `src/features/heat-window-planner/services/FacilityService.ts`
- [ ] T011 [P] Define `TemperatureService` interface in `src/features/heat-window-planner/services/TemperatureService.ts`
- [ ] T012 Implement `CdfFacilityService` in `src/features/heat-window-planner/services/CdfFacilityService.ts`
- [ ] T013 Implement `CdfTemperatureService` in `src/features/heat-window-planner/services/CdfTemperatureService.ts`
- [ ] T014 Implement `HeatWindowAnalysisService` in `src/features/heat-window-planner/services/HeatWindowAnalysisService.ts`
- [ ] T015 [P] Add unit tests in `src/features/heat-window-planner/services/HeatWindowAnalysisService.test.ts`
- [ ] T016 Implement `PlannerStateProvider` + `usePlannerState` in `src/features/heat-window-planner/hooks/PlannerStateProvider.tsx` and `usePlannerState.ts` (host state per `contracts/planner-host-state.schema.json`)
- [ ] T017 Implement `useHeatWindowPlannerViewModel` in `src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.ts` with host `syncInternalState`
- [ ] T018 [P] Add view model tests in `src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.test.ts`

**Checkpoint**: Foundation ready — utilities, services, state, and view model scaffold complete

---

## Phase 3: User Story 1 — View recommended low-heat windows (Priority: P1) 🎯 MVP

**Goal**: Planner selects facility + horizon and sees ranked calendar-week recommendations with heat-risk labels

**Independent Test**: Select facility with ≥3y data → ≥3 ranked weeks with low/moderate/extreme badges; insufficient data → blocked message (spec User Story 1)

### Tests for User Story 1

- [ ] T019 [P] [US1] Add failing tests for recommendations UI in `src/features/heat-window-planner/components/RecommendationsPanel.test.tsx`

### Implementation for User Story 1

- [ ] T020 [P] [US1] Implement `FacilityPicker` in `src/features/heat-window-planner/components/FacilityPicker.tsx`
- [ ] T021 [P] [US1] Implement `HorizonPicker` (12-month default) in `src/features/heat-window-planner/components/HorizonPicker.tsx`
- [ ] T022 [US1] Implement `RecommendationsPanel` (loading/error/insufficient-data) in `src/features/heat-window-planner/components/RecommendationsPanel.tsx`
- [ ] T023 [US1] Implement `PlannerPage` shell in `src/features/heat-window-planner/components/PlannerPage.tsx` wiring pickers + recommendations

**Checkpoint**: User Story 1 fully testable — **MVP demo ready**

---

## Phase 4: User Story 2 — Warn on high-heat date selection (Priority: P2)

**Goal**: Planner proposes a date and receives extreme-heat warning, explanation, and alternative weeks

**Independent Test**: Proposed extreme-heat date → warning + ≥1 alternative; low-heat date → no blocking warning (spec User Story 2)

### Tests for User Story 2

- [ ] T024 [P] [US2] Add failing tests in `src/features/heat-window-planner/components/ProposedDatePanel.test.tsx`

### Implementation for User Story 2

- [ ] T025 [US2] Extend `assessProposedDate` flow in `src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.ts`
- [ ] T026 [US2] Implement `ProposedDatePanel` in `src/features/heat-window-planner/components/ProposedDatePanel.tsx`
- [ ] T027 [US2] Wire `ProposedDatePanel` into `src/features/heat-window-planner/components/PlannerPage.tsx`

**Checkpoint**: User Stories 1 and 2 work independently

---

## Phase 5: User Story 3 — Compare candidate windows (Priority: P3)

**Goal**: Planner adds/removes weeks and compares heat-risk profiles side by side

**Independent Test**: Add two weeks → comparison shows risk + rank; remove one → others persist; reload restores comparison (spec User Story 3)

### Tests for User Story 3

- [ ] T028 [P] [US3] Add failing tests in `src/features/heat-window-planner/components/WindowComparisonPanel.test.tsx`

### Implementation for User Story 3

- [ ] T029 [US3] Extend `comparisonWeekKeys` host sync in `src/features/heat-window-planner/hooks/PlannerStateProvider.tsx` and view model
- [ ] T030 [US3] Implement `WindowComparisonPanel` in `src/features/heat-window-planner/components/WindowComparisonPanel.tsx`
- [ ] T031 [US3] Wire `WindowComparisonPanel` into `src/features/heat-window-planner/components/PlannerPage.tsx`

**Checkpoint**: All three user stories independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Replace starter app, update shell tests, validate quickstart

- [ ] T032 Replace welcome checklist with `PlannerPage` in `src/App.tsx`
- [ ] T033 Update planner shell tests in `src/App.test.tsx`
- [ ] T034 [P] Execute manual validation from `specs/001-heat-window-planner/quickstart.md` and fix any gaps

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** → **Phase 2** → **Phases 3–5** (sequential P1→P2→P3 recommended) → **Phase 6**
- **T004** blocks T012, T013 (CDF bindings required for real CDF services)

### User Story Dependencies

- **US1**: Requires Phase 2 complete
- **US2**: Requires US1 view model + `PlannerPage` (extends same page; independently testable via `ProposedDatePanel.test.tsx`)
- **US3**: Requires US1 recommendations (comparison selects from ranked weeks); independently testable via `WindowComparisonPanel.test.tsx`

### Parallel Opportunities

| After checkpoint | Parallel tasks |
|------------------|----------------|
| Phase 1 | T002, T003 |
| Phase 2 early | T005–T011, T015, T018 (while T004 discovery runs) |
| Phase 2 utils | T006+T008 parallel with T007+T009 |
| US1 | T019–T021 parallel, then T022→T023 |
| US2 | T024 parallel with T025 prep |
| US3 | T028 parallel with T029 prep |
| Polish | T034 parallel with T033 after T032 |

---

## Parallel Example: User Story 1

```bash
# Tests + pickers in parallel:
T019  RecommendationsPanel.test.tsx
T020  FacilityPicker.tsx
T021  HorizonPicker.tsx

# Then sequentially:
T022  RecommendationsPanel.tsx
T023  PlannerPage.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Complete Phase 1 + Phase 2
2. Complete Phase 3 (US1)
3. **STOP and VALIDATE** against `quickstart.md` P1 checklist
4. Demo in Fusion

### Incremental Delivery

1. US1 → demo (MVP)
2. US2 → safety warnings
3. US3 → comparison
4. Phase 6 → ship replacing starter UI

### Suggested next command

```text
/speckit.implement
```

Start with **T001** or ask the agent to implement **Phase 1–2** before UI.

---

## Task Summary

| Phase | Tasks | Story |
|-------|-------|-------|
| 1 Setup | T001–T003 (3) | — |
| 2 Foundational | T004–T018 (15) | — |
| 3 US1 P1 | T019–T023 (5) | MVP |
| 4 US2 P2 | T024–T027 (4) | |
| 5 US3 P3 | T028–T031 (4) | |
| 6 Polish | T032–T034 (3) | |
| **Total** | **34 tasks** | |

**MVP scope**: Phase 1 + Phase 2 + Phase 3 (23 tasks)
