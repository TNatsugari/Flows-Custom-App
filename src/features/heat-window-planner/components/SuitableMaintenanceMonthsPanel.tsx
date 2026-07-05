import { Alert, AlertDescription, Loader } from '@cognite/aura/components';
import { useMemo } from 'react';

import { useHeatWindowPlannerViewModel } from '../hooks/useHeatWindowPlannerViewModel';
import { maintenanceTemperatureRangeLabel } from '../utils/maintenance-temperature';
import {
  listSuitableMaintenanceMonths,
} from '../utils/suitable-maintenance-months';

export function SuitableMaintenanceMonthsPanel() {
  const {
    selectedSeries,
    isAnalyzing,
    analysisError,
    dataQuality,
    recommendations,
  } = useHeatWindowPlannerViewModel();

  const suitableMonths = useMemo(
    () => listSuitableMaintenanceMonths(recommendations),
    [recommendations],
  );

  if (!selectedSeries) {
    return (
      <Alert variant="secondary">
        <AlertDescription>
          Select a temperature time series to see suitable maintenance months.
        </AlertDescription>
      </Alert>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="inline-flex items-center gap-2 text-muted-foreground" aria-live="polite">
        <Loader size={20} />
        <span>Finding suitable months for {selectedSeries.name}...</span>
      </div>
    );
  }

  if (analysisError) {
    return (
      <Alert>
        <AlertDescription>{analysisError}</AlertDescription>
      </Alert>
    );
  }

  if (dataQuality && !dataQuality.canRecommend) {
    return (
      <Alert>
        <AlertDescription>{dataQuality.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-medium">Suitable maintenance months</h2>
        <p className="text-sm text-muted-foreground">
          Proposed months for {selectedSeries.name} where average temperature is within{' '}
          {maintenanceTemperatureRangeLabel()}.
        </p>
      </div>

      {suitableMonths.length === 0 ? (
        <Alert variant="secondary">
          <AlertDescription>
            No months satisfy the {maintenanceTemperatureRangeLabel()} constraint.
          </AlertDescription>
        </Alert>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {suitableMonths.map((month) => (
            <li key={month.monthNumber}>
              <span className="rounded-full border border-border bg-muted-background px-4 py-2 text-sm">
                {month.displayLabel}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
