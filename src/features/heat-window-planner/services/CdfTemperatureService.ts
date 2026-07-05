import type { CogniteClient } from '@cognite/sdk';

import { parseDailyMaxDatapoints } from '../utils/parse-datapoints';
import { retryWithBackoff } from '../utils/retry-with-backoff';
import type { DailyMaxPoint, TemperatureService } from './TemperatureService';

const RETRY_OPTIONS = {
  maxAttempts: 4,
  baseDelayMs: 500,
  maxDelayMs: 8_000,
} as const;

export class CdfTemperatureService implements TemperatureService {
  constructor(private readonly client: CogniteClient) {}

  async fetchDailyMax(timeSeriesExternalId: string, start: Date, end: Date): Promise<DailyMaxPoint[]> {
    const response = await retryWithBackoff(
      () =>
        this.client.datapoints.retrieve({
          items: [{ externalId: timeSeriesExternalId }],
          aggregates: ['max'],
          granularity: '1d',
          start,
          end,
          limit: 10_000,
        }),
      RETRY_OPTIONS,
    );

    return parseDailyMaxDatapoints(response);
  }
}
