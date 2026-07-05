import { cdfBindings } from '../config/cdf-bindings';
import type { DailyMaxPoint } from '../services/TemperatureService';
import type { DataQualityReport, HeatRisk } from '../types/heat-window';
import type { CalendarWeek } from './calendar-week';
import { getWeekEndSunday, getWeekStartMonday, toIsoDate } from './calendar-week';
import {
  isSuitableMaintenanceTemperature,
  maintenanceTemperatureMinCelsius,
  maintenanceTemperatureRangeLabel,
} from './maintenance-temperature';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const GAP_WARNING_PERCENT = 10;

function minimumHistoryYears(): number {
  return cdfBindings.minimumHistoryYears;
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) {
    return sorted[lower];
  }
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

export function classifyHeatRisk(peakDailyMax: number, p75: number, p90: number): HeatRisk {
  if (peakDailyMax > p90) {
    return 'extreme';
  }
  if (peakDailyMax > p75) {
    return 'moderate';
  }
  return 'low';
}

export function buildDataQualityReport(points: DailyMaxPoint[]): DataQualityReport {
  if (points.length === 0) {
    return {
      yearsAvailable: 0,
      gapPercent: 100,
      canRecommend: false,
      message: 'No temperature history is available for this time series.',
    };
  }

  const sortedDates = points.map((p) => p.date).sort();
  const first = new Date(`${sortedDates[0]}T00:00:00Z`);
  const last = new Date(`${sortedDates[sortedDates.length - 1]}T00:00:00Z`);
  const totalDays = Math.floor((last.getTime() - first.getTime()) / MS_PER_DAY) + 1;
  const gapPercent = totalDays === 0 ? 100 : ((totalDays - points.length) / totalDays) * 100;
  const yearsAvailable = totalDays / 365.25;
  const minYears = minimumHistoryYears();
  const canRecommend = totalDays >= minYears * 365.25;

  let message = 'Temperature history meets the minimum requirement.';
  if (!canRecommend) {
    message = `At least ${minYears} year${minYears === 1 ? '' : 's'} of temperature history is required (found ${yearsAvailable.toFixed(1)} years).`;
  } else if (gapPercent > GAP_WARNING_PERCENT) {
    message = `Temperature history has gaps (${gapPercent.toFixed(0)}% missing days). Recommendations may be less reliable.`;
  }

  return {
    yearsAvailable,
    gapPercent,
    canRecommend,
    message,
  };
}

function calendarWeekIndex(weekStart: Date): number {
  const year = weekStart.getUTCFullYear();
  const jan1Monday = getWeekStartMonday(new Date(Date.UTC(year, 0, 1)));
  return Math.floor((weekStart.getTime() - jan1Monday.getTime()) / (7 * MS_PER_DAY)) + 1;
}

/** Historical peak daily max per calendar-week index across all years. */
function buildCalendarWeekPeaks(points: DailyMaxPoint[]): Map<number, number[]> {
  const yearlyPeaks = new Map<string, number>();

  for (const point of points) {
    const date = new Date(`${point.date}T00:00:00Z`);
    const weekStart = getWeekStartMonday(date);
    const year = weekStart.getUTCFullYear();
    const index = calendarWeekIndex(weekStart);
    const key = `${year}-${index}`;
    const current = yearlyPeaks.get(key) ?? Number.NEGATIVE_INFINITY;
    yearlyPeaks.set(key, Math.max(current, point.maxCelsius));
  }

  const byIndex = new Map<number, number[]>();
  for (const [key, peak] of yearlyPeaks) {
    const index = Number(key.split('-')[1]);
    const list = byIndex.get(index) ?? [];
    list.push(peak);
    byIndex.set(index, list);
  }

  return byIndex;
}

export type ScoredWeek = {
  week: CalendarWeek;
  peakDailyMaxCelsius: number;
  historicalPercentile: number;
  heatRisk: HeatRisk;
  explanation: string;
};

export function scoreWeeksInHorizon(
  horizonWeeks: CalendarWeek[],
  historyPoints: DailyMaxPoint[],
): ScoredWeek[] {
  const baselines = buildCalendarWeekPeaks(historyPoints);

  return horizonWeeks.map((week) => {
    const index = calendarWeekIndex(week.start);
    const historicalPeaks = baselines.get(index) ?? [];

    if (historicalPeaks.length === 0) {
      return {
        week,
        peakDailyMaxCelsius: 0,
        historicalPercentile: 50,
        heatRisk: 'moderate',
        explanation: 'Insufficient historical data for this calendar week.',
      };
    }

    const p75 = percentile(historicalPeaks, 75);
    const p90 = percentile(historicalPeaks, 90);
    const climatologyPeak = percentile(historicalPeaks, 50);
    const rankPercentile =
      (historicalPeaks.filter((v) => v <= climatologyPeak).length / historicalPeaks.length) * 100;
    const heatRisk = classifyHeatRisk(climatologyPeak, p75, p90);

    let explanation =
      heatRisk === 'low'
        ? `Historically cooler calendar week (typical peak ${climatologyPeak.toFixed(1)}°C).`
        : heatRisk === 'moderate'
          ? `Moderate heat exposure expected (typical peak ${climatologyPeak.toFixed(1)}°C).`
          : `Historically hot calendar week (typical peak ${climatologyPeak.toFixed(1)}°C exceeds 90th percentile ${p90.toFixed(1)}°C).`;

    if (!isSuitableMaintenanceTemperature(climatologyPeak)) {
      if (climatologyPeak < maintenanceTemperatureMinCelsius()) {
        explanation = `Too cold for maintenance (typical peak ${climatologyPeak.toFixed(1)}°C; recommended range ${maintenanceTemperatureRangeLabel()}).`;
      } else {
        explanation = `Too hot for maintenance (typical peak ${climatologyPeak.toFixed(1)}°C; recommended range ${maintenanceTemperatureRangeLabel()}).`;
      }
    }

    return {
      week,
      peakDailyMaxCelsius: climatologyPeak,
      historicalPercentile: rankPercentile,
      heatRisk,
      explanation,
    };
  });
}

export function rankRecommendations(scored: ScoredWeek[]): ScoredWeek[] {
  return [...scored].sort((a, b) => {
    const aSuitable = isSuitableMaintenanceTemperature(a.peakDailyMaxCelsius);
    const bSuitable = isSuitableMaintenanceTemperature(b.peakDailyMaxCelsius);
    if (aSuitable !== bSuitable) {
      return aSuitable ? -1 : 1;
    }
    return a.historicalPercentile - b.historicalPercentile;
  });
}

export function toWeekWindow(scored: ScoredWeek) {
  return {
    weekKey: scored.week.weekKey,
    start: toIsoDate(scored.week.start),
    end: toIsoDate(scored.week.end),
    peakDailyMaxCelsius: scored.peakDailyMaxCelsius,
    historicalPercentile: scored.historicalPercentile,
    heatRisk: scored.heatRisk,
    explanation: scored.explanation,
  };
}

export function peakForWeek(points: DailyMaxPoint[], week: CalendarWeek): number | null {
  const inWeek = points.filter((point) => {
    const date = new Date(`${point.date}T00:00:00Z`);
    return date >= week.start && date <= getWeekEndSunday(week.start);
  });
  if (inWeek.length === 0) {
    return null;
  }
  return Math.max(...inWeek.map((p) => p.maxCelsius));
}
