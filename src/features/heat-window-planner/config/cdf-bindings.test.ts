import { describe, expect, it } from 'vitest';

import { listConfiguredTemperatureSeries } from './cdf-bindings';

describe(listConfiguredTemperatureSeries.name, () => {
  it('should return configured series with non-empty name and external ID', () => {
    const series = listConfiguredTemperatureSeries();

    expect(series.length).toBeGreaterThan(0);
    for (const entry of series) {
      expect(entry.name.length).toBeGreaterThan(0);
      expect(entry.externalId.length).toBeGreaterThan(0);
    }
  });
});
