export type HeatRisk = 'low' | 'moderate' | 'extreme';

/** A temperature time series the planner can analyze for maintenance windows. */
export type TemperatureSeriesOption = {
  /** CDF time series external ID. */
  externalId: string;
  /** Display name shown in the picker (e.g. "Tokyo Temperature"). */
  name: string;
};

export type PlanningHorizon = {
  start: string;
  end: string;
};

export type CalendarWeekWindow = {
  weekKey: string;
  start: string;
  end: string;
  peakDailyMaxCelsius: number | null;
  historicalPercentile: number | null;
  heatRisk: HeatRisk;
  explanation: string;
};

export type WindowRecommendation = CalendarWeekWindow & {
  rank: number;
};

export type DataQualityReport = {
  yearsAvailable: number;
  gapPercent: number;
  canRecommend: boolean;
  message: string;
};

export type AnalysisResult =
  | { status: 'ok'; recommendations: WindowRecommendation[]; dataQuality: DataQualityReport }
  | { status: 'insufficient_data'; dataQuality: DataQualityReport };

export type ProposedDateAssessment = {
  proposedDate: string;
  containingWeek: CalendarWeekWindow;
  warningLevel: 'none' | 'extreme' | 'too_cold' | 'too_hot';
};

export type PlannerHostState = {
  selectedSeriesExternalId: string | null;
  horizonStart: string;
  horizonEnd: string;
};
