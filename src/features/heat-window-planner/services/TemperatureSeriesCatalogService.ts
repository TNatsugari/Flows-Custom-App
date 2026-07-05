import type { TemperatureSeriesOption } from '../types/heat-window';

export type { TemperatureSeriesOption };

export interface TemperatureSeriesCatalogService {
  listSeries(): Promise<TemperatureSeriesOption[]>;
}
