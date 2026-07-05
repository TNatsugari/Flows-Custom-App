import { describe, expect, it } from 'vitest';

import { parseDailyMaxDatapoints } from './parse-datapoints';

describe(parseDailyMaxDatapoints.name, () => {
  it('should parse aggregate datapoints from an array response', () => {
    const points = parseDailyMaxDatapoints([
      {
        datapoints: [
          { timestamp: new Date('2024-01-01T00:00:00Z'), max: 12.5 },
          { timestamp: new Date('2024-01-02T00:00:00Z'), max: 14 },
        ],
      },
    ]);

    expect(points).toEqual([
      { date: '2024-01-01', maxCelsius: 12.5 },
      { date: '2024-01-02', maxCelsius: 14 },
    ]);
  });

  it('should parse aggregate datapoints from an items wrapper response', () => {
    const points = parseDailyMaxDatapoints({
      items: [
        {
          datapoints: [{ timestamp: 1704067200000, max: 18 }],
        },
      ],
    });

    expect(points).toHaveLength(1);
    expect(points[0]?.maxCelsius).toBe(18);
  });
});
