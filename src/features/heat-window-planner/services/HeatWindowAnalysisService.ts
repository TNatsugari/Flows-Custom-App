import { cdfBindings } from '../config/cdf-bindings';
import type { AnalysisResult, ProposedDateAssessment, TemperatureSeriesOption, WindowRecommendation } from '../types/heat-window';
import { enumerateWeeksInRange, findWeekContaining } from '../utils/calendar-week';
import {
  buildDataQualityReport,
  rankRecommendations,
  scoreWeeksInHorizon,
  toWeekWindow,
} from '../utils/heat-risk';
import {
  isSuitableMaintenanceTemperature,
  maintenanceTemperatureMinCelsius,
} from '../utils/maintenance-temperature';
import type { TemperatureService } from './TemperatureService';

export class HeatWindowAnalysisService {
  constructor(private readonly temperatureService: TemperatureService) {}

  private async loadHistory(series: TemperatureSeriesOption, horizonStart: Date, horizonEnd: Date) {
    const minLookbackStart = new Date(horizonEnd);
    minLookbackStart.setUTCFullYear(
      minLookbackStart.getUTCFullYear() - cdfBindings.minimumHistoryYears,
    );
    const fetchStart =
      horizonStart.getTime() < minLookbackStart.getTime() ? horizonStart : minLookbackStart;

    return this.temperatureService.fetchDailyMax(series.externalId, fetchStart, horizonEnd);
  }

  async recommendWindows(input: {
    series: TemperatureSeriesOption;
    horizonStart: Date;
    horizonEnd: Date;
  }): Promise<AnalysisResult> {
    const history = await this.loadHistory(input.series, input.horizonStart, input.horizonEnd);
    const dataQuality = buildDataQualityReport(history);

    if (!dataQuality.canRecommend) {
      return { status: 'insufficient_data', dataQuality };
    }

    const weeks = enumerateWeeksInRange(input.horizonStart, input.horizonEnd);
    const scored = rankRecommendations(scoreWeeksInHorizon(weeks, history));
    const recommendations: WindowRecommendation[] = scored.map((entry, index) => ({
      ...toWeekWindow(entry),
      rank: index + 1,
    }));

    return { status: 'ok', recommendations, dataQuality };
  }

  async assessProposedDate(input: {
    series: TemperatureSeriesOption;
    proposedDate: Date;
    horizonStart: Date;
    horizonEnd: Date;
  }): Promise<{ assessment: ProposedDateAssessment; alternatives: WindowRecommendation[] }> {
    const analysis = await this.recommendWindows(input);
    const weeks = enumerateWeeksInRange(input.horizonStart, input.horizonEnd);
    const containing = findWeekContaining(input.proposedDate, weeks);

    if (!containing) {
      throw new Error('Proposed date is outside the planning horizon.');
    }

    const history = await this.loadHistory(input.series, input.horizonStart, input.horizonEnd);
    const scored = scoreWeeksInHorizon([containing], history)[0];
    const containingWeek = toWeekWindow(scored);
    const peak = containingWeek.peakDailyMaxCelsius ?? 0;

    let warningLevel: ProposedDateAssessment['warningLevel'] = 'none';
    if (containingWeek.heatRisk === 'extreme') {
      warningLevel = 'extreme';
    } else if (!isSuitableMaintenanceTemperature(peak)) {
      warningLevel = peak < maintenanceTemperatureMinCelsius() ? 'too_cold' : 'too_hot';
    }

    const alternatives =
      analysis.status === 'ok'
        ? analysis.recommendations
            .filter(
              (week) =>
                week.heatRisk !== 'extreme' &&
                week.peakDailyMaxCelsius !== null &&
                isSuitableMaintenanceTemperature(week.peakDailyMaxCelsius),
            )
            .slice(0, 3)
        : [];

    return {
      assessment: {
        proposedDate: input.proposedDate.toISOString().slice(0, 10),
        containingWeek,
        warningLevel,
      },
      alternatives,
    };
  }
}
