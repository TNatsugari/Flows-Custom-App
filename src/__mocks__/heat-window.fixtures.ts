import type { DailyMaxPoint } from '../features/heat-window-planner/services/TemperatureService';
import type { TemperatureSeriesOption } from '../features/heat-window-planner/types/heat-window';

export const mockTemperatureSeries: TemperatureSeriesOption[] = [
  { externalId: 'ts-temp-north', name: 'North Plant' },
  { externalId: 'ts-temp-south', name: 'South Plant' },
  { externalId: 'ts-temp-east', name: 'East Plant' },
];

function isoDate(year: number, month: number, day: number): string {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

const DAYS_PER_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Three years of synthetic daily max temps with a hot mid-summer week. */
export function buildSyntheticDailyMaxHistory(endYear: number): DailyMaxPoint[] {
  const points: DailyMaxPoint[] = [];
  for (let year = endYear - 3; year < endYear; year += 1) {
    const isLeap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    for (let month = 1; month <= 12; month += 1) {
      const daysInMonth = month === 2 && isLeap ? 29 : DAYS_PER_MONTH[month - 1];
      for (let day = 1; day <= daysInMonth; day += 1) {
        const seasonal = 15 + 10 * Math.sin(((month - 1) / 11) * Math.PI);
        const heatSpike = month === 7 && day >= 15 && day <= 21 ? 12 : 0;
        points.push({
          date: isoDate(year, month, day),
          maxCelsius: seasonal + heatSpike + (day % 3),
        });
      }
    }
  }
  return points;
}

export const mockDailyMaxHistory = buildSyntheticDailyMaxHistory(2026);
