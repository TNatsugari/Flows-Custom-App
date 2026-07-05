import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@cognite/aura/components';

import { useHeatWindowPlannerViewModel } from '../hooks/useHeatWindowPlannerViewModel';

export function TemperatureSeriesPicker() {
  const { temperatureSeries, selectedSeries, isLoadingSeries, seriesError, selectSeries } =
    useHeatWindowPlannerViewModel();

  if (seriesError) {
    return <p role="alert">{seriesError}</p>;
  }

  if (!isLoadingSeries && temperatureSeries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        No temperature time series configured. Add name and external ID pairs to{' '}
        <code className="text-xs">src/features/heat-window-planner/config/cdf-bindings.ts</code>.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="temperature-series-select">Temperature time series</Label>
      <Select
        value={selectedSeries?.externalId ?? ''}
        onValueChange={(value) => {
          if (value) {
            selectSeries(value);
          }
        }}
        disabled={isLoadingSeries}
      >
        <SelectTrigger id="temperature-series-select" className="w-full">
          <SelectValue
            placeholder={
              isLoadingSeries ? 'Loading time series...' : 'Select a temperature time series'
            }
          />
        </SelectTrigger>
        <SelectContent>
          {temperatureSeries.map((series) => (
            <SelectItem key={series.externalId} value={series.externalId}>
              {series.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
