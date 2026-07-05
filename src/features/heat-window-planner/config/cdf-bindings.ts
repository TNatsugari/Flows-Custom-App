import type { TemperatureSeriesOption } from '../types/heat-window';

/**
 * jp-demo data source for the Maintenance Window Planner.
 *
 * Add your three temperature time series here. In Fusion, open each time series and copy:
 * - **Name** → `name`
 * - **External ID** (Properties) → `externalId`
 *
 * Example:
 * ```ts
 * { name: 'Tokyo Temperature', externalId: 'jp-demo-tokyo-temp' },
 * ```
 */
export const cdfBindings = {
  temperatureSeries: [
    { name: 'Tokyo Temperature', externalId: 'Tokyo-Temperature' },
    { name: 'Sapporo Temperature', externalId: 'Sapporo-Temperature' },
    { name: 'Naha Temperature', externalId: 'Naha-Temperature' },
  ] satisfies TemperatureSeriesOption[],
  /** Covers jp-demo history (2022+) through the current planning cycle end. */
  defaultHorizonStart: '2022-01-01',
  /** End of the default analysis window; extend when adding future planning years. */
  defaultHorizonEnd: '2026-01-01',
  defaultTimeZone: 'Asia/Tokyo',
  minimumHistoryYears: 2,
  maintenanceTemperatureMinCelsius: 10,
  maintenanceTemperatureMaxCelsius: 25,
} as const;

export function listConfiguredTemperatureSeries(): TemperatureSeriesOption[] {
  return cdfBindings.temperatureSeries.filter(
    (entry) => entry.name.length > 0 && entry.externalId.length > 0,
  );
}
