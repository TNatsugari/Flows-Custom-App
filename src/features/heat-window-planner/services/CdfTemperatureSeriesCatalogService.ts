import type { CogniteClient } from '@cognite/sdk';

import { listConfiguredTemperatureSeries } from '../config/cdf-bindings';
import type { TemperatureSeriesOption } from '../types/heat-window';
import type { TemperatureSeriesCatalogService } from './TemperatureSeriesCatalogService';

export class CdfTemperatureSeriesCatalogService implements TemperatureSeriesCatalogService {
  constructor(private readonly client: CogniteClient) {}

  async listSeries(): Promise<TemperatureSeriesOption[]> {
    const configured = listConfiguredTemperatureSeries();
    if (configured.length === 0) {
      return [];
    }

    try {
      const metadata = await this.client.timeseries.retrieve(
        configured.map((series) => ({ externalId: series.externalId })),
        { ignoreUnknownIds: true },
      );

      return configured.map((series) => {
        const match = metadata.find((item) => item.externalId === series.externalId);
        return {
          externalId: series.externalId,
          name: match?.name ?? series.name,
        };
      });
    } catch {
      return configured.map((series) => ({ ...series }));
    }
  }
}
