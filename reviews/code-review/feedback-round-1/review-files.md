## File inventory: Maintenance Window Planner

| File | Structure | Quality | Patterns | Tests | Notes |
| ---- | --------- | ------- | -------- | ----- | ----- |
| src/main.tsx | 5 | 5 | N/A | N/A | Bootstrap only |
| src/App.tsx | 5 | 5 | 4 | ✓ | Host connect + CogniteSdkProvider; injectable deps |
| src/App.test.tsx | 4 | 4 | N/A | ✓ | Loading + planner shell |
| src/vite-env.d.ts | N/A | N/A | N/A | N/A | Types only |
| src/lib/utils.ts | 3 | 3 | N/A | ✗ | `cn()` unused in app (1.5) |
| src/__mocks__/heat-window.fixtures.ts | 4 | 5 | N/A | N/A | Shared test data |
| src/features/heat-window-planner/types/heat-window.ts | 5 | 5 | N/A | N/A | Clear domain types |
| src/features/heat-window-planner/config/cdf-bindings.ts | 4 | 5 | N/A | ✗ | Config surface; untested filter helper |
| src/features/heat-window-planner/hooks/PlannerStateProvider.tsx | 4 | 4 | 4 | ⚠ | Host state + parse; partial branch coverage |
| src/features/heat-window-planner/hooks/usePlannerState.ts | 5 | 5 | N/A | N/A | Re-export barrel |
| src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.ts | 4 | 4 | 5 | ✓ | ViewModel + context DI; dead assess/compare paths |
| src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.test.tsx | 4 | 4 | N/A | ✓ | Happy path only |
| src/features/heat-window-planner/services/TemperatureService.ts | 5 | 5 | N/A | N/A | Interface only |
| src/features/heat-window-planner/services/TemperatureSeriesCatalogService.ts | 5 | 5 | N/A | N/A | Interface only |
| src/features/heat-window-planner/services/CdfTemperatureService.ts | 4 | 4 | 5 | ✗ | SDK datapoints; 0% line coverage (1.4) |
| src/features/heat-window-planner/services/CdfTemperatureSeriesCatalogService.ts | 4 | 5 | 5 | ✓ | SDK retrieve with fallback |
| src/features/heat-window-planner/services/CdfTemperatureSeriesCatalogService.test.ts | 4 | 4 | N/A | ✓ | Mocked config |
| src/features/heat-window-planner/services/HeatWindowAnalysisService.ts | 4 | 4 | 5 | ⚠ | Core analysis; assessProposedDate undertested |
| src/features/heat-window-planner/services/HeatWindowAnalysisService.test.ts | 4 | 4 | N/A | ⚠ | recommendWindows only |
| src/features/heat-window-planner/utils/calendar-week.ts | 4 | 5 | N/A | ✓ | |
| src/features/heat-window-planner/utils/heat-risk.ts | 4 | 4 | N/A | ✓ | Percentile scoring + range rules |
| src/features/heat-window-planner/utils/maintenance-temperature.ts | 5 | 5 | N/A | ✓ | |
| src/features/heat-window-planner/utils/parse-datapoints.ts | 4 | 5 | N/A | ✓ | SDK response normalization |
| src/features/heat-window-planner/utils/suitable-maintenance-months.ts | 4 | 5 | N/A | ✓ | Month aggregation |
| src/features/heat-window-planner/utils/line-chart.ts | 4 | 4 | N/A | ⚠ | Chart layout; partial branch coverage |
| src/features/heat-window-planner/utils/horizon-timeline.ts | 3 | 4 | N/A | ✓ | **Not imported by production code** (1.5) |
| src/features/heat-window-planner/components/PlannerPage.tsx | 5 | 5 | 4 | ✗ | Page composition; no direct test |
| src/features/heat-window-planner/components/TemperatureSeriesPicker.tsx | 4 | 4 | 4 | ✗ | Presentational + VM |
| src/features/heat-window-planner/components/HorizonPicker.tsx | 4 | 4 | 4 | ✗ | Presentational |
| src/features/heat-window-planner/components/HistoricalTemperatureChart.tsx | 4 | 4 | 4 | ✗ | Chart wrapper; no component test |
| src/features/heat-window-planner/components/CdfStyleTemperatureChart.tsx | 3 | 4 | 4 | ✗ | Custom SVG chart; 67% lines |
| src/features/heat-window-planner/components/SuitableMaintenanceMonthsPanel.tsx | 4 | 4 | 4 | ✓ | Primary recommendation UI |
| src/features/heat-window-planner/components/SuitableMaintenanceMonthsPanel.test.tsx | 4 | 4 | N/A | ✓ | |
| src/features/heat-window-planner/components/ProposedDatePanel.tsx | 4 | 4 | 4 | ✗ | **Orphan — not mounted** (1.5) |
| src/features/heat-window-planner/components/WindowComparisonPanel.tsx | 4 | 4 | 4 | ✗ | **Unreachable — no UI adds comparisons** (1.5) |
