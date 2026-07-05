import { Alert, AlertDescription, Loader } from '@cognite/aura/components';
import { useMemo } from 'react';

import { useHeatWindowPlannerViewModel } from '../hooks/useHeatWindowPlannerViewModel';
import type { LineChartPoint } from '../utils/line-chart';
import { filterPointsInRange } from '../utils/line-chart';
import { CdfStyleTemperatureChart } from './CdfStyleTemperatureChart';

export function HistoricalTemperatureChart() {
  const {
    selectedSeries,
    horizonStart,
    horizonEnd,
    historicalDailyMax,
    isLoadingHistorical,
    historicalError,
  } = useHeatWindowPlannerViewModel();

  const points: LineChartPoint[] = useMemo(
    () =>
      filterPointsInRange(
        historicalDailyMax.map((point) => ({ date: point.date, value: point.maxCelsius })),
        horizonStart,
        horizonEnd,
      ),
    [historicalDailyMax, horizonStart, horizonEnd],
  );

  if (!selectedSeries) {
    return null;
  }

  if (isLoadingHistorical) {
    return (
      <div className="inline-flex items-center gap-2 text-muted-foreground" aria-live="polite">
        <Loader size={20} />
        <span>Loading historical temperature for {selectedSeries.name}...</span>
      </div>
    );
  }

  if (historicalError) {
    return (
      <Alert variant="error">
        <AlertDescription>{historicalError}</AlertDescription>
      </Alert>
    );
  }

  return (
    <CdfStyleTemperatureChart
      title={`Historical temperature — ${selectedSeries.name}`}
      description={`Daily maximum temperature from CDF (${horizonStart} to ${horizonEnd}). Hover to inspect values.`}
      points={points}
      emptyMessage={`No historical temperature data was returned for ${selectedSeries.name} in this horizon. Check the time series external ID and CDF access.`}
    />
  );
}
