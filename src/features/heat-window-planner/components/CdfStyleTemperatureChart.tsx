import { useMemo, useState } from 'react';

import { cdfBindings } from '../config/cdf-bindings';
import type { LineChartHighlight, LineChartPoint } from '../utils/line-chart';
import {
  buildAreaPath,
  buildHighlightRect,
  buildLinePath,
  buildMonthTicks,
  buildYTicks,
  createLineChartLayout,
  dateAtPointerX,
  findNearestPoint,
  mapX,
  mapY,
} from '../utils/line-chart';

type CdfStyleTemperatureChartProps = {
  title: string;
  description?: string;
  points: LineChartPoint[];
  highlights?: LineChartHighlight[];
  showComfortBand?: boolean;
  emptyMessage?: string;
};

const CHART_WIDTH = 760;
const CHART_HEIGHT = 320;
const COMFORT_MIN = cdfBindings.maintenanceTemperatureMinCelsius;
const COMFORT_MAX = cdfBindings.maintenanceTemperatureMaxCelsius;

export function CdfStyleTemperatureChart({
  title,
  description,
  points,
  highlights = [],
  showComfortBand = true,
  emptyMessage = 'No temperature data available.',
}: CdfStyleTemperatureChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<LineChartPoint | null>(null);

  const layout = useMemo(
    () =>
      createLineChartLayout(points, CHART_WIDTH, CHART_HEIGHT, {
        comfortMin: COMFORT_MIN,
        comfortMax: COMFORT_MAX,
      }),
    [points],
  );

  if (!layout) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
        <h2 className="text-lg font-medium">{title}</h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  const linePath = buildLinePath(points, layout);
  const areaPath = buildAreaPath(points, layout);
  const monthTicks = buildMonthTicks(layout);
  const yTicks = buildYTicks(layout);
  const plotBottom = CHART_HEIGHT - layout.padding.bottom;
  const comfortTop = mapY(COMFORT_MAX, layout);
  const comfortBottom = mapY(COMFORT_MIN, layout);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-medium">{title}</h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {showComfortBand ? (
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-[#86efac]/60" />
              Suitable range ({COMFORT_MIN}–{COMFORT_MAX}°C)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-0.5 w-3 bg-[#2563eb]" />
              Temperature
            </span>
          </div>
        ) : null}
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="w-full"
          role="img"
          aria-label={title}
          onMouseLeave={() => setHoveredPoint(null)}
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const scaleX = CHART_WIDTH / rect.width;
            const pointerX = (event.clientX - rect.left) * scaleX;
            const dateMs = dateAtPointerX(pointerX, layout);
            setHoveredPoint(findNearestPoint(points, dateMs));
          }}
        >
          <defs>
            <linearGradient id="temperature-area-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <rect
            x={layout.padding.left}
            y={layout.padding.top}
            width={CHART_WIDTH - layout.padding.left - layout.padding.right}
            height={plotBottom - layout.padding.top}
            fill="#f8fafc"
            stroke="#e2e8f0"
          />

          {showComfortBand ? (
            <rect
              x={layout.padding.left}
              y={comfortTop}
              width={CHART_WIDTH - layout.padding.left - layout.padding.right}
              height={Math.max(0, comfortBottom - comfortTop)}
              fill="#86efac"
              opacity={0.35}
            />
          ) : null}

          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={layout.padding.left}
                x2={CHART_WIDTH - layout.padding.right}
                y1={mapY(tick, layout)}
                y2={mapY(tick, layout)}
                stroke="#e2e8f0"
              />
              <text
                x={layout.padding.left - 8}
                y={mapY(tick, layout) + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="11"
              >
                {tick}°C
              </text>
            </g>
          ))}

          {showComfortBand ? (
            <>
              <line
                x1={layout.padding.left}
                x2={CHART_WIDTH - layout.padding.right}
                y1={mapY(COMFORT_MIN, layout)}
                y2={mapY(COMFORT_MIN, layout)}
                stroke="#0ea5e9"
                strokeDasharray="5 4"
                strokeWidth={1.5}
              />
              <line
                x1={layout.padding.left}
                x2={CHART_WIDTH - layout.padding.right}
                y1={mapY(COMFORT_MAX, layout)}
                y2={mapY(COMFORT_MAX, layout)}
                stroke="#f97316"
                strokeDasharray="5 4"
                strokeWidth={1.5}
              />
            </>
          ) : null}

          {highlights.map((highlight) => {
            const rect = buildHighlightRect(highlight, layout);
            return (
              <rect
                key={`${highlight.start}-${highlight.end}`}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                fill={highlight.fill}
                opacity={0.45}
              />
            );
          })}

          <path d={areaPath} fill="url(#temperature-area-fill)" />
          <path d={linePath} fill="none" stroke="#2563eb" strokeWidth={2.5} />

          {hoveredPoint ? (
            <g>
              <line
                x1={mapX(hoveredPoint.date, layout)}
                x2={mapX(hoveredPoint.date, layout)}
                y1={layout.padding.top}
                y2={plotBottom}
                stroke="#94a3b8"
                strokeDasharray="4 4"
              />
              <circle
                cx={mapX(hoveredPoint.date, layout)}
                cy={mapY(hoveredPoint.value, layout)}
                r={4}
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth={2}
              />
            </g>
          ) : null}

          {monthTicks.map((tick) => (
            <text
              key={`${tick.label}-${tick.x}`}
              x={tick.x}
              y={CHART_HEIGHT - 10}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
            >
              {tick.label}
            </text>
          ))}
        </svg>

        {hoveredPoint ? (
          <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-border bg-background/95 px-3 py-2 text-xs shadow-sm">
            <p className="font-medium">{hoveredPoint.date}</p>
            <p>{hoveredPoint.value.toFixed(1)}°C</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
