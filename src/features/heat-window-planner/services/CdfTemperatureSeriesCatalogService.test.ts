import { CogniteClient } from '@cognite/sdk';
import { describe, expect, it, vi } from 'vitest';

import { CdfTemperatureSeriesCatalogService } from './CdfTemperatureSeriesCatalogService';

vi.mock('../config/cdf-bindings', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../config/cdf-bindings')>();
  return {
    ...actual,
    listConfiguredTemperatureSeries: vi.fn(actual.listConfiguredTemperatureSeries),
  };
});

describe(CdfTemperatureSeriesCatalogService.name, () => {
  it('should return an empty list when no series are configured', async () => {
    const { listConfiguredTemperatureSeries } = await import('../config/cdf-bindings');
    vi.mocked(listConfiguredTemperatureSeries).mockReturnValue([]);

    const client = new CogniteClient({
      appId: 'test',
      project: 'jp-demo',
      baseUrl: 'https://cognite.test',
      oidcTokenProvider: async () => 'token',
    });
    const service = new CdfTemperatureSeriesCatalogService(client);

    await expect(service.listSeries()).resolves.toEqual([]);
  });

  it('should enrich configured series names from CDF metadata', async () => {
    const { listConfiguredTemperatureSeries } = await import('../config/cdf-bindings');
    vi.mocked(listConfiguredTemperatureSeries).mockReturnValue([
      { name: 'Tokyo Temperature', externalId: 'ts-tokyo' },
    ]);

    const retrieve = vi.fn(() =>
      Promise.resolve([{ externalId: 'ts-tokyo', name: 'Tokyo Temperature (CDF)' }]),
    );
    const client = {
      timeseries: { retrieve },
    } as unknown as CogniteClient;
    const service = new CdfTemperatureSeriesCatalogService(client);

    await expect(service.listSeries()).resolves.toEqual([
      { externalId: 'ts-tokyo', name: 'Tokyo Temperature (CDF)' },
    ]);
    expect(retrieve).toHaveBeenCalledOnce();
  });

  it('should fall back to configured names when metadata lookup fails', async () => {
    const { listConfiguredTemperatureSeries } = await import('../config/cdf-bindings');
    vi.mocked(listConfiguredTemperatureSeries).mockReturnValue([
      { name: 'Tokyo Temperature', externalId: 'ts-tokyo' },
    ]);

    const client = {
      timeseries: {
        retrieve: vi.fn(() => Promise.reject(new Error('network error'))),
      },
    } as unknown as CogniteClient;
    const service = new CdfTemperatureSeriesCatalogService(client);

    await expect(service.listSeries()).resolves.toEqual([
      { externalId: 'ts-tokyo', name: 'Tokyo Temperature' },
    ]);
  });
});
