import { describe, expect, it, vi, afterEach } from 'vitest';

import { mockDailyMaxHistory, mockTemperatureSeries } from '@/__mocks__/heat-window.fixtures';
import * as heatRisk from '../utils/heat-risk';

import { HeatWindowAnalysisService } from './HeatWindowAnalysisService';
import type { DailyMaxPoint } from './TemperatureService';
import type { TemperatureService } from './TemperatureService';

function buildConstantHistory(tempCelsius: number): DailyMaxPoint[] {
  const points: DailyMaxPoint[] = [];
  for (let year = 2022; year < 2026; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= 28; day += 1) {
        const m = String(month).padStart(2, '0');
        const d = String(day).padStart(2, '0');
        points.push({ date: `${year}-${m}-${d}`, maxCelsius: tempCelsius });
      }
    }
  }
  return points;
}

describe(HeatWindowAnalysisService.name, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return ranked recommendations when history is sufficient', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() => Promise.resolve(mockDailyMaxHistory)),
    };
    const service = new HeatWindowAnalysisService(temperatureService);

    const result = await service.recommendWindows({
      series: mockTemperatureSeries[0],
      horizonStart: new Date('2026-06-01T00:00:00Z'),
      horizonEnd: new Date('2026-08-31T00:00:00Z'),
    });

    expect(result.status).toBe('ok');
    if (result.status === 'ok') {
      expect(result.recommendations.length).toBeGreaterThanOrEqual(3);
      expect(result.recommendations[0].rank).toBe(1);
    }
  });

  it('should block recommendations when history is insufficient', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() =>
        Promise.resolve([{ date: '2026-01-01', maxCelsius: 20 }]),
      ),
    };
    const service = new HeatWindowAnalysisService(temperatureService);

    const result = await service.recommendWindows({
      series: mockTemperatureSeries[0],
      horizonStart: new Date('2026-06-01T00:00:00Z'),
      horizonEnd: new Date('2026-08-31T00:00:00Z'),
    });

    expect(result.status).toBe('insufficient_data');
  });

  it('should assess a proposed date with no warning when temperature is suitable', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() => Promise.resolve(mockDailyMaxHistory)),
    };
    const service = new HeatWindowAnalysisService(temperatureService);

    const result = await service.assessProposedDate({
      series: mockTemperatureSeries[0],
      proposedDate: new Date('2025-04-15T00:00:00Z'),
      horizonStart: new Date('2025-01-01T00:00:00Z'),
      horizonEnd: new Date('2025-12-31T00:00:00Z'),
    });

    expect(result.assessment.warningLevel).toBe('none');
    expect(result.assessment.proposedDate).toBe('2025-04-15');
  });

  it('should flag proposed dates that are too cold for maintenance', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() => Promise.resolve(buildConstantHistory(5))),
    };
    const service = new HeatWindowAnalysisService(temperatureService);

    const result = await service.assessProposedDate({
      series: mockTemperatureSeries[0],
      proposedDate: new Date('2025-01-15T00:00:00Z'),
      horizonStart: new Date('2025-01-01T00:00:00Z'),
      horizonEnd: new Date('2025-12-31T00:00:00Z'),
    });

    expect(result.assessment.warningLevel).toBe('too_cold');
  });

  it('should flag proposed dates that are too hot for maintenance', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() => Promise.resolve(buildConstantHistory(28))),
    };
    const service = new HeatWindowAnalysisService(temperatureService);

    const result = await service.assessProposedDate({
      series: mockTemperatureSeries[0],
      proposedDate: new Date('2025-06-15T00:00:00Z'),
      horizonStart: new Date('2025-01-01T00:00:00Z'),
      horizonEnd: new Date('2025-12-31T00:00:00Z'),
    });

    expect(result.assessment.warningLevel).toBe('too_hot');
  });

  it('should flag proposed dates when the scored week is extreme', async () => {
    // Climatology scoring rarely yields extreme end-to-end; spy the scored week instead.
    vi.spyOn(heatRisk, 'scoreWeeksInHorizon').mockReturnValue([
      {
        week: {
          weekKey: '2025-W29',
          start: new Date('2025-07-14T00:00:00Z'),
          end: new Date('2025-07-20T00:00:00Z'),
        },
        peakDailyMaxCelsius: 36,
        historicalPercentile: 95,
        heatRisk: 'extreme',
        explanation: 'Historically hot calendar week.',
      },
    ]);
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() => Promise.resolve(mockDailyMaxHistory)),
    };
    const service = new HeatWindowAnalysisService(temperatureService);

    const result = await service.assessProposedDate({
      series: mockTemperatureSeries[0],
      proposedDate: new Date('2025-07-17T00:00:00Z'),
      horizonStart: new Date('2025-01-01T00:00:00Z'),
      horizonEnd: new Date('2025-12-31T00:00:00Z'),
    });

    expect(result.assessment.warningLevel).toBe('extreme');
  });
});
