import type { DailyMaxPoint } from '../services/TemperatureService';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function extractDatapointSeriesList(response: unknown): unknown[] {
  if (Array.isArray(response)) {
    return response;
  }
  if (isRecord(response) && Array.isArray(response.items)) {
    return response.items;
  }
  return [];
}

function readTimestamp(value: unknown): string | null {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'number') {
    return new Date(value).toISOString().slice(0, 10);
  }
  if (typeof value === 'string' && value.length > 0) {
    return value.slice(0, 10);
  }
  return null;
}

function readAggregateValue(datapoint: Record<string, unknown>): number | null {
  if (typeof datapoint.max === 'number') {
    return datapoint.max;
  }
  if (typeof datapoint.average === 'number') {
    return datapoint.average;
  }
  if (typeof datapoint.value === 'number') {
    return datapoint.value;
  }
  return null;
}

/** Parse Cognite SDK datapoints.retrieve aggregate responses into daily max points. */
export function parseDailyMaxDatapoints(response: unknown): DailyMaxPoint[] {
  const seriesList = extractDatapointSeriesList(response);
  const points: DailyMaxPoint[] = [];

  for (const series of seriesList) {
    if (!isRecord(series) || !Array.isArray(series.datapoints)) {
      continue;
    }
    for (const datapoint of series.datapoints) {
      if (!isRecord(datapoint)) {
        continue;
      }
      const date = readTimestamp(datapoint.timestamp);
      const maxCelsius = readAggregateValue(datapoint);
      if (!date || maxCelsius === null) {
        continue;
      }
      points.push({ date, maxCelsius });
    }
  }

  const uniqueByDate = new Map<string, DailyMaxPoint>();
  for (const point of points) {
    uniqueByDate.set(point.date, point);
  }

  return [...uniqueByDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}
