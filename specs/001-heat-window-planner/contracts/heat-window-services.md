# Service Contracts: Heat Window Planner

**Feature**: [spec.md](../spec.md) | **Date**: 2026-07-05

Injectable service interfaces (implementations in `src/features/heat-window-planner/services/`).

---

## FacilityService

```typescript
export type FacilitySummary = {
  externalId: string;
  name: string;
  temperatureTimeSeriesExternalId: string;
};

export interface FacilityService {
  listFacilities(): Promise<FacilitySummary[]>;
}
```

**Behavior**:
- Returns all Facility view instances (dynamic count)
- Throws typed error if CDF request fails
- Never filters to a fixed site count

---

## TemperatureService

```typescript
export type DailyMaxPoint = {
  date: string; // ISO date YYYY-MM-DD
  maxCelsius: number;
};

export interface TemperatureService {
  fetchDailyMax(
    timeSeriesExternalId: string,
    start: Date,
    end: Date,
  ): Promise<DailyMaxPoint[]>;
}
```

**Behavior**:
- Uses server-side daily max aggregate
- Returns empty array only when CDF has no data (caller handles quality report)

---

## HeatWindowAnalysisService

```typescript
export type HeatRisk = 'low' | 'moderate' | 'extreme';

export type WindowRecommendation = {
  weekKey: string;
  start: string;
  end: string;
  heatRisk: HeatRisk;
  rank: number;
  explanation: string;
};

export type AnalysisResult =
  | { status: 'ok'; recommendations: WindowRecommendation[]; dataQuality: DataQualityReport }
  | { status: 'insufficient_data'; dataQuality: DataQualityReport };

export interface HeatWindowAnalysisService {
  recommendWindows(input: {
    facility: FacilitySummary;
    horizonStart: Date;
    horizonEnd: Date;
  }): Promise<AnalysisResult>;

  assessProposedDate(input: {
    facility: FacilitySummary;
    proposedDate: Date;
    horizonStart: Date;
    horizonEnd: Date;
  }): Promise<{
    assessment: ProposedDateAssessment;
    alternatives: WindowRecommendation[];
  }>;
}
```

**Behavior**:
- `recommendWindows`: ranks Mon–Sun weeks in horizon by ascending historical heat percentile
- `assessProposedDate`: maps date to containing week; returns warning if extreme
- Pure percentile logic delegated to `heat-risk.ts` utilities

---

## ViewModel contract (`useHeatWindowPlannerViewModel`)

**Inputs** (from `usePlannerState` + host API):
- `selectedFacilityExternalId`, `horizonStart`, `horizonEnd`, `proposedDate`, `comparisonWeekKeys`

**Outputs**:
- `facilities`, `isLoadingFacilities`, `facilitiesError`
- `recommendations`, `isAnalyzing`, `analysisError`, `dataQuality`
- `proposedAssessment`, `alternatives`
- `comparisonWindows`
- Actions: `selectFacility`, `setHorizon`, `setProposedDate`, `toggleComparisonWeek`, `clearComparison`

**Host sync**: ViewModel calls `api.syncInternalState` when host-synced fields change.
