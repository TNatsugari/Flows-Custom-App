export type LineChartPoint = {
  date: string;
  value: number;
};

export type LineChartHighlight = {
  start: string;
  end: string;
  fill: string;
  label?: string;
};

export type LineChartLayout = {
  width: number;
  height: number;
  padding: { top: number; right: number; bottom: number; left: number };
  minValue: number;
  maxValue: number;
  minDateMs: number;
  maxDateMs: number;
};

export type LineChartLayoutOptions = {
  comfortMin?: number;
  comfortMax?: number;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseDate(isoDate: string): number {
  return new Date(`${isoDate}T00:00:00Z`).getTime();
}

export function createLineChartLayout(
  points: LineChartPoint[],
  width: number,
  height: number,
  options?: LineChartLayoutOptions,
): LineChartLayout | null {
  if (points.length === 0) {
    return null;
  }

  const values = points.map((point) => point.value);
  const dates = points.map((point) => parseDate(point.date));
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const comfortMin = options?.comfortMin ?? dataMin;
  const comfortMax = options?.comfortMax ?? dataMax;
  const minValue = Math.min(dataMin, comfortMin);
  const maxValue = Math.max(dataMax, comfortMax);
  const valuePadding = (maxValue - minValue) * 0.08 || 2;

  return {
    width,
    height,
    padding: { top: 20, right: 20, bottom: 36, left: 48 },
    minValue: minValue - valuePadding,
    maxValue: maxValue + valuePadding,
    minDateMs: Math.min(...dates),
    maxDateMs: Math.max(...dates),
  };
}

export function mapX(date: string, layout: LineChartLayout): number {
  const span = layout.maxDateMs - layout.minDateMs || MS_PER_DAY;
  const ratio = (parseDate(date) - layout.minDateMs) / span;
  const plotWidth = layout.width - layout.padding.left - layout.padding.right;
  return layout.padding.left + ratio * plotWidth;
}

export function mapY(value: number, layout: LineChartLayout): number {
  const span = layout.maxValue - layout.minValue || 1;
  const ratio = (value - layout.minValue) / span;
  const plotHeight = layout.height - layout.padding.top - layout.padding.bottom;
  return layout.padding.top + (1 - ratio) * plotHeight;
}

export function buildLinePath(points: LineChartPoint[], layout: LineChartLayout): string {
  return points
    .map((point, index) => {
      const x = mapX(point.date, layout);
      const y = mapY(point.value, layout);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

export function buildAreaPath(points: LineChartPoint[], layout: LineChartLayout): string {
  if (points.length === 0) {
    return '';
  }
  const line = buildLinePath(points, layout);
  const firstX = mapX(points[0].date, layout);
  const lastX = mapX(points[points.length - 1].date, layout);
  const baseY = layout.height - layout.padding.bottom;
  return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
}

export function buildHighlightRect(
  highlight: LineChartHighlight,
  layout: LineChartLayout,
): { x: number; y: number; width: number; height: number } {
  const plotTop = layout.padding.top;
  const plotHeight = layout.height - layout.padding.top - layout.padding.bottom;
  const xStart = mapX(highlight.start, layout);
  const xEnd = mapX(highlight.end, layout);
  return {
    x: Math.min(xStart, xEnd),
    y: plotTop,
    width: Math.max(2, Math.abs(xEnd - xStart)),
    height: plotHeight,
  };
}

export function buildMonthTicks(
  layout: LineChartLayout,
  maxTicks = 12,
): Array<{ label: string; x: number }> {
  const ticks: Array<{ label: string; x: number }> = [];
  const start = new Date(layout.minDateMs);
  const end = new Date(layout.maxDateMs);
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  const stepMonths = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (MS_PER_DAY * 30 * maxTicks)));

  while (cursor.getTime() <= end.getTime() && ticks.length < maxTicks) {
    const iso = cursor.toISOString().slice(0, 10);
    ticks.push({
      label: cursor.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
      x: mapX(iso, layout),
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + stepMonths);
  }

  return ticks;
}

export function buildYTicks(layout: LineChartLayout, step = 5): number[] {
  const ticks: number[] = [];
  const first = Math.ceil(layout.minValue / step) * step;
  for (let value = first; value <= layout.maxValue; value += step) {
    ticks.push(value);
  }
  return ticks;
}

/** Last 12 months before horizon end (inclusive), ISO date strings. */
export function forecastWindowStart(horizonEnd: string): string {
  const end = new Date(`${horizonEnd}T00:00:00Z`);
  const start = new Date(end);
  start.setUTCFullYear(start.getUTCFullYear() - 1);
  return start.toISOString().slice(0, 10);
}

export function filterPointsInRange(
  points: LineChartPoint[],
  rangeStart: string,
  rangeEnd: string,
): LineChartPoint[] {
  return points.filter((point) => point.date >= rangeStart && point.date <= rangeEnd);
}

export function findNearestPoint(
  points: LineChartPoint[],
  dateMs: number,
): LineChartPoint | null {
  if (points.length === 0) {
    return null;
  }
  let nearest = points[0];
  let nearestDistance = Math.abs(parseDate(nearest.date) - dateMs);
  for (const point of points) {
    const distance = Math.abs(parseDate(point.date) - dateMs);
    if (distance < nearestDistance) {
      nearest = point;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function dateAtPointerX(pointerX: number, layout: LineChartLayout): number {
  const plotWidth = layout.width - layout.padding.left - layout.padding.right;
  const ratio = (pointerX - layout.padding.left) / plotWidth;
  const span = layout.maxDateMs - layout.minDateMs || MS_PER_DAY;
  return layout.minDateMs + ratio * span;
}
