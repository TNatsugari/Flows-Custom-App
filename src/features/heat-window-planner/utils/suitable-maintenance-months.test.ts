import { describe, expect, it } from 'vitest';

import type { WindowRecommendation } from '../types/heat-window';
import { formatSuitableMonthDisplay, listSuitableMaintenanceMonths } from './suitable-maintenance-months';

function week(
  start: string,
  peak: number,
  heatRisk: WindowRecommendation['heatRisk'],
): WindowRecommendation {
  return {
    weekKey: `week-${start}`,
    start,
    end: start,
    peakDailyMaxCelsius: peak,
    historicalPercentile: 50,
    heatRisk,
    explanation: 'test',
    rank: 1,
  };
}

describe(listSuitableMaintenanceMonths.name, () => {
  it('should list calendar months with average temperature within 10–25°C', () => {
    const months = listSuitableMaintenanceMonths([
      week('2024-03-03', 18, 'low'),
      week('2025-03-10', 20, 'low'),
      week('2025-07-07', 32, 'extreme'),
      week('2024-11-04', 12, 'low'),
      week('2025-11-11', 14, 'low'),
    ]);

    expect(months.map((month) => month.label)).toEqual(['Mar', 'Nov']);
    expect(months[0]?.displayLabel).toBe('Mar - Average 19 °C');
    expect(months[1]?.displayLabel).toBe('Nov - Average 13 °C');
  });

  it('should exclude months outside the maintenance temperature range', () => {
    const months = listSuitableMaintenanceMonths([week('2025-01-06', 5, 'low')]);
    expect(months).toHaveLength(0);
  });
});

describe(formatSuitableMonthDisplay.name, () => {
  it('should format month label with rounded average temperature', () => {
    expect(formatSuitableMonthDisplay('Jun', 16.4)).toBe('Jun - Average 16 °C');
  });
});
