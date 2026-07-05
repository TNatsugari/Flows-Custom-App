import { useCogniteSdk } from '@cognite/app-sdk/react';
import { useQuery } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useMemo } from 'react';

import { cdfBindings } from '../config/cdf-bindings';
import { CdfTemperatureSeriesCatalogService } from '../services/CdfTemperatureSeriesCatalogService';
import { CdfTemperatureService } from '../services/CdfTemperatureService';
import { HeatWindowAnalysisService } from '../services/HeatWindowAnalysisService';
import type { TemperatureSeriesCatalogService } from '../services/TemperatureSeriesCatalogService';
import type { TemperatureService } from '../services/TemperatureService';
import type {
  DataQualityReport,
  TemperatureSeriesOption,
  WindowRecommendation,
} from '../types/heat-window';
import type { DailyMaxPoint } from '../services/TemperatureService';
import { usePlannerState } from './PlannerStateProvider';

export type HeatWindowPlannerViewModel = {
  temperatureSeries: TemperatureSeriesOption[];
  isLoadingSeries: boolean;
  seriesError: string | null;
  selectedSeries: TemperatureSeriesOption | null;
  horizonStart: string;
  horizonEnd: string;
  recommendations: WindowRecommendation[];
  isAnalyzing: boolean;
  analysisError: string | null;
  dataQuality: DataQualityReport | null;
  historicalDailyMax: DailyMaxPoint[];
  isLoadingHistorical: boolean;
  historicalError: string | null;
  selectSeries: (externalId: string) => void;
  setHorizon: (start: string, end: string) => void;
};

type Deps = {
  useCogniteSdk: typeof useCogniteSdk;
  catalogServiceFactory: (client: ReturnType<typeof useCogniteSdk>) => TemperatureSeriesCatalogService;
  temperatureServiceFactory: (client: ReturnType<typeof useCogniteSdk>) => TemperatureService;
  analysisServiceFactory: (temperatureService: TemperatureService) => HeatWindowAnalysisService;
};

const defaultDeps: Deps = {
  useCogniteSdk,
  catalogServiceFactory: (client) => new CdfTemperatureSeriesCatalogService(client),
  temperatureServiceFactory: (client) => new CdfTemperatureService(client),
  analysisServiceFactory: (temperatureService) => new HeatWindowAnalysisService(temperatureService),
};

export const HeatWindowPlannerViewModelContext = createContext<Deps>(defaultDeps);

export function useHeatWindowPlannerViewModel(): HeatWindowPlannerViewModel {
  const {
    useCogniteSdk: useSdk,
    catalogServiceFactory,
    temperatureServiceFactory,
    analysisServiceFactory,
  } = useContext(HeatWindowPlannerViewModelContext);
  const client = useSdk();
  const { state, setState } = usePlannerState();

  const catalogService = useMemo(() => catalogServiceFactory(client), [catalogServiceFactory, client]);
  const temperatureService = useMemo(
    () => temperatureServiceFactory(client),
    [client, temperatureServiceFactory],
  );
  const analysisService = useMemo(
    () => analysisServiceFactory(temperatureService),
    [analysisServiceFactory, temperatureService],
  );

  const seriesQuery = useQuery({
    queryKey: ['temperature-series'],
    queryFn: () => catalogService.listSeries(),
  });

  const selectedSeries = useMemo(
    () => seriesQuery.data?.find((series) => series.externalId === state.selectedSeriesExternalId) ?? null,
    [seriesQuery.data, state.selectedSeriesExternalId],
  );

  const analysisQuery = useQuery({
    queryKey: ['recommendations', selectedSeries?.externalId, state.horizonStart, state.horizonEnd],
    queryFn: () => {
      if (!selectedSeries) {
        throw new Error('No temperature series selected');
      }
      return analysisService.recommendWindows({
        series: selectedSeries,
        horizonStart: new Date(`${state.horizonStart}T00:00:00Z`),
        horizonEnd: new Date(`${state.horizonEnd}T00:00:00Z`),
      });
    },
    enabled: Boolean(selectedSeries),
  });

  const historicalQuery = useQuery({
    queryKey: [
      'historical-daily-max',
      selectedSeries?.externalId,
      state.horizonStart,
      state.horizonEnd,
    ],
    queryFn: () => {
      if (!selectedSeries) {
        throw new Error('No temperature series selected');
      }
      const horizonStart = new Date(`${state.horizonStart}T00:00:00Z`);
      const horizonEnd = new Date(`${state.horizonEnd}T00:00:00Z`);
      const minLookbackStart = new Date(horizonEnd);
      minLookbackStart.setUTCFullYear(
        minLookbackStart.getUTCFullYear() - cdfBindings.minimumHistoryYears,
      );
      const fetchStart =
        horizonStart.getTime() < minLookbackStart.getTime() ? horizonStart : minLookbackStart;

      return temperatureService.fetchDailyMax(selectedSeries.externalId, fetchStart, horizonEnd);
    },
    enabled: Boolean(selectedSeries),
  });

  const selectSeries = useCallback(
    (externalId: string) => {
      setState((current) => ({
        ...current,
        selectedSeriesExternalId: externalId,
      }));
    },
    [setState],
  );

  const setHorizon = useCallback(
    (start: string, end: string) => {
      setState((current) => ({ ...current, horizonStart: start, horizonEnd: end }));
    },
    [setState],
  );

  const recommendations =
    analysisQuery.data?.status === 'ok' ? analysisQuery.data.recommendations : [];

  const dataQuality = analysisQuery.data?.dataQuality ?? null;

  return {
    temperatureSeries: seriesQuery.data ?? [],
    isLoadingSeries: seriesQuery.isLoading,
    seriesError: seriesQuery.error ? seriesQuery.error.message : null,
    selectedSeries,
    horizonStart: state.horizonStart,
    horizonEnd: state.horizonEnd,
    recommendations,
    isAnalyzing: analysisQuery.isLoading,
    analysisError: analysisQuery.error ? analysisQuery.error.message : null,
    dataQuality,
    historicalDailyMax: historicalQuery.data ?? [],
    isLoadingHistorical: historicalQuery.isLoading,
    historicalError: historicalQuery.error ? historicalQuery.error.message : null,
    selectSeries,
    setHorizon,
  };
}
