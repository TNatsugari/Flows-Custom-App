import type { CogniteClient } from '@cognite/sdk';
import { describe, expect, it, vi } from 'vitest';

import { CdfTemperatureService } from './CdfTemperatureService';

describe(CdfTemperatureService.name, () => {
  it('should retrieve daily max aggregates via the SDK', async () => {
    const retrieve = vi.fn(() =>
      Promise.resolve({
        items: [
          {
            datapoints: [
              { timestamp: '2024-06-01', max: 18.5 },
              { timestamp: '2024-06-02', max: 19.2 },
            ],
          },
        ],
      }),
    );
    const client = {
      datapoints: { retrieve },
    } as unknown as CogniteClient;

    const service = new CdfTemperatureService(client);
    const start = new Date('2024-06-01T00:00:00Z');
    const end = new Date('2024-06-03T00:00:00Z');
    const result = await service.fetchDailyMax('Tokyo-Temperature', start, end);

    expect(retrieve).toHaveBeenCalledWith({
      items: [{ externalId: 'Tokyo-Temperature' }],
      aggregates: ['max'],
      granularity: '1d',
      start,
      end,
      limit: 10_000,
    });
    expect(result).toEqual([
      { date: '2024-06-01', maxCelsius: 18.5 },
      { date: '2024-06-02', maxCelsius: 19.2 },
    ]);
  });

  it('should retry when the SDK returns rate limit errors', async () => {
    const retrieve = vi
      .fn()
      .mockRejectedValueOnce({ status: 429, retryAfter: 0 })
      .mockResolvedValueOnce({
        items: [{ datapoints: [{ timestamp: '2024-01-01', max: 12 }] }],
      });
    const client = {
      datapoints: { retrieve },
    } as unknown as CogniteClient;

    const service = new CdfTemperatureService(client);
    const result = await service.fetchDailyMax(
      'Tokyo-Temperature',
      new Date('2024-01-01T00:00:00Z'),
      new Date('2024-01-02T00:00:00Z'),
    );

    expect(retrieve).toHaveBeenCalledTimes(2);
    expect(result).toEqual([{ date: '2024-01-01', maxCelsius: 12 }]);
  });
});
