import type { WindowRecommendation } from '../types/heat-window';
import { isSuitableMaintenanceTemperature } from './maintenance-temperature';

export type SuitableMaintenanceMonth = {
  monthNumber: number;
  label: string;
  averageCelsius: number;
  displayLabel: string;
};

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function monthNumberFromDate(isoDate: string): number {
  return Number(isoDate.slice(5, 7));
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function formatSuitableMonthDisplay(label: string, averageCelsius: number): string {
  return `${label} - Average ${Math.round(averageCelsius)} °C`;
}

/** Proposed calendar months (Jan–Dec) whose average temperature is within the maintenance range. */
export function listSuitableMaintenanceMonths(
  weeks: WindowRecommendation[],
): SuitableMaintenanceMonth[] {
  const byMonth = new Map<number, number[]>();

  for (const week of weeks) {
    if (week.peakDailyMaxCelsius === null) {
      continue;
    }
    const monthNumber = monthNumberFromDate(week.start);
    const peaks = byMonth.get(monthNumber) ?? [];
    peaks.push(week.peakDailyMaxCelsius);
    byMonth.set(monthNumber, peaks);
  }

  const suitable: SuitableMaintenanceMonth[] = [];

  for (const [monthNumber, peaks] of byMonth) {
    const averageCelsius = average(peaks);
    if (!isSuitableMaintenanceTemperature(averageCelsius)) {
      continue;
    }
    const label = MONTH_NAMES[monthNumber - 1] ?? `M${monthNumber}`;
    suitable.push({
      monthNumber,
      label,
      averageCelsius,
      displayLabel: formatSuitableMonthDisplay(label, averageCelsius),
    });
  }

  return suitable.sort((a, b) => a.monthNumber - b.monthNumber);
}
