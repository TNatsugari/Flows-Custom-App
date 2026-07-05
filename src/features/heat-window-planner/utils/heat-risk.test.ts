import { describe, expect, it } from 'vitest';

import { buildSyntheticDailyMaxHistory } from '@/__mocks__/heat-window.fixtures';

import { enumerateWeeksInRange } from './calendar-week';
import {
  buildDataQualityReport,
  classifyHeatRisk,
  percentile,
  rankRecommendations,
  scoreWeeksInHorizon,
} from './heat-risk';

describe('heat-risk', () => {
  it('should classify extreme above 90th percentile', () => {
    expect(classifyHeatRisk(40, 30, 35)).toBe('extreme');
    expect(classifyHeatRisk(32, 30, 35)).toBe('moderate');
    expect(classifyHeatRisk(28, 30, 35)).toBe('low');
  });

  it('should compute percentile', () => {
    expect(percentile([1, 2, 3, 4], 50)).toBe(2.5);
  });

  it('should block recommendations under two years of data', () => {
    const report = buildDataQualityReport([
      { date: '2026-01-01', maxCelsius: 20 },
      { date: '2026-01-02', maxCelsius: 21 },
    ]);
    expect(report.canRecommend).toBe(false);
  });

  it('should rank cooler weeks first', () => {
    const history = buildSyntheticDailyMaxHistory(2026);
    const weeks = enumerateWeeksInRange(new Date('2026-06-01T00:00:00Z'), new Date('2026-08-31T00:00:00Z'));
    const scored = scoreWeeksInHorizon(weeks, history);
    const ranked = rankRecommendations(scored);
    expect(ranked[0].historicalPercentile).toBeLessThanOrEqual(ranked[ranked.length - 1].historicalPercentile);
  });
});
