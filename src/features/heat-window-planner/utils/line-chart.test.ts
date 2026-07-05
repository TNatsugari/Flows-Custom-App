import { describe, expect, it } from 'vitest';

import {
  buildLinePath,
  createLineChartLayout,
  filterPointsInRange,
  forecastWindowStart,
} from './line-chart';

describe('line-chart', () => {
  const points = [
    { date: '2024-01-01', value: 10 },
    { date: '2024-06-01', value: 25 },
    { date: '2024-12-01', value: 12 },
  ];

  it('should build a line path for chart points', () => {
    const layout = createLineChartLayout(points, 400, 200, { comfortMin: 10, comfortMax: 25 });
    expect(layout).not.toBeNull();
    if (!layout) {
      return;
    }
    const path = buildLinePath(points, layout);
    expect(path.startsWith('M')).toBe(true);
    expect(path.includes('L')).toBe(true);
  });

  it('should compute forecast window start one year before horizon end', () => {
    expect(forecastWindowStart('2026-01-01')).toBe('2025-01-01');
  });

  it('should filter points inside a date range', () => {
    const filtered = filterPointsInRange(points, '2024-05-01', '2024-12-31');
    expect(filtered).toHaveLength(2);
  });
});
