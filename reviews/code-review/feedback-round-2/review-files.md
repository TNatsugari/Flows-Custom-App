## File inventory: Maintenance Window Planner

| File | Structure | Quality | Patterns | Tests | Notes |
| ---- | --------- | ------- | -------- | ----- | ----- |
| src/main.tsx | 5 | 5 | N/A | N/A | Bootstrap only |
| src/App.tsx | 5 | 5 | 5 | ✓ | Host connect + CogniteSdkProvider; injectable deps |
| src/App.test.tsx | 4 | 4 | N/A | ✓ | Loading, planner shell, host sync |
| src/vite-env.d.ts | N/A | N/A | N/A | N/A | Types only |
| src/__mocks__/heat-window.fixtures.ts | 4 | 5 | N/A | N/A | Shared synthetic history |
| src/features/heat-window-planner/types/heat-window.ts | 5 | 5 | N/A | N/A | Domain types; `ProposedDateAssessment` only used by service API |
| src/features/heat-window-planner/config/cdf-bindings.ts | 4 | 5 | N/A | ✓ | Config + horizon docs |
| src/features/heat-window-planner/hooks/PlannerStateProvider.tsx | 4 | 5 | 5 | ✓ | Host state parse + sync |
| src/features/heat-window-planner/hooks/usePlannerState.ts | 5 | 5 | N/A | N/A | Re-export barrel |
| src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.ts | 5 | 5 | 5 | ✓ | Slim ViewModel; context DI |
| src/features/heat-window-planner/hooks/useHeatWindowPlannerViewModel.test.tsx | 4 | 4 | N/A | ✓ | Happy path |
| src/features/heat-window-planner/services/TemperatureService.ts | 5 | 5 | N/A | N/A | Interface only |
| src/features/heat-window-planner/services/TemperatureSeriesCatalogService.ts | 5 | 5 | N/A | N/A | Interface only |
| src/features/heat-window-planner/services/CdfTemperatureService.ts | 4 | 5 | 5 | ✓ | SDK datapoints + 429 backoff |
| src/features/heat-window-planner/services/CdfTemperatureService.test.ts | 4 | 4 | N/A | ✓ | Retrieve + retry |
| src/features/heat-window-planner/services/CdfTemperatureSeriesCatalogService.ts | 4 | 5 | 5 | ✓ | Config + SDK fallback |
| src/features/heat-window-planner/services/CdfTemperatureSeriesCatalogService.test.ts | 4 | 4 | N/A | ⚠ | `vi.mock` on config (justified) |
| src/features/heat-window-planner/services/HeatWindowAnalysisService.ts | 4 | 4 | 5 | ✓ | Core analysis; `assessProposedDate` unused from UI |
| src/features/heat-window-planner/services/HeatWindowAnalysisService.test.ts | 4 | 4 | N/A | ✓ | recommend + assess paths |
| src/features/heat-window-planner/utils/calendar-week.ts | 4 | 5 | N/A | ✓ | |
| src/features/heat-window-planner/utils/heat-risk.ts | 4 | 4 | N/A | ✓ | Climatology scoring |
| src/features/heat-window-planner/utils/maintenance-temperature.ts | 5 | 5 | N/A | ✓ | |
| src/features/heat-window-planner/utils/parse-datapoints.ts | 4 | 5 | N/A | ✓ | SDK response normalization |
| src/features/heat-window-planner/utils/suitable-maintenance-months.ts | 4 | 5 | N/A | ✓ | Month aggregation |
| src/features/heat-window-planner/utils/line-chart.ts | 4 | 4 | N/A | ⚠ | Chart layout; 72% lines |
| src/features/heat-window-planner/utils/retry-with-backoff.ts | 4 | 5 | N/A | ✓ | Backoff + jitter + Retry-After |
| src/features/heat-window-planner/components/PlannerPage.tsx | 5 | 5 | 4 | ✓ | Page composition |
| src/features/heat-window-planner/components/TemperatureSeriesPicker.tsx | 4 | 4 | 4 | ✗ | Presentational; covered via integration |
| src/features/heat-window-planner/components/HorizonPicker.tsx | 4 | 4 | 4 | ✓ | Date inputs |
| src/features/heat-window-planner/components/HistoricalTemperatureChart.tsx | 4 | 5 | 4 | ✓ | Loading/error/chart |
| src/features/heat-window-planner/components/CdfStyleTemperatureChart.tsx | 4 | 4 | 4 | ✓ | Custom SVG; hover paths partial |
| src/features/heat-window-planner/components/SuitableMaintenanceMonthsPanel.tsx | 4 | 4 | 4 | ✓ | Primary recommendation UI |
