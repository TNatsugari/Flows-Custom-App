import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor, act } from '@testing-library/react';
import { CogniteClient } from '@cognite/sdk';
import type { ComponentType, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { mockDailyMaxHistory, mockTemperatureSeries } from '@/__mocks__/heat-window.fixtures';

import {
  HeatWindowPlannerViewModelContext,
  useHeatWindowPlannerViewModel,
} from './useHeatWindowPlannerViewModel';
import { PlannerStateProvider } from './PlannerStateProvider';
import { HeatWindowAnalysisService } from '../services/HeatWindowAnalysisService';
import type { TemperatureSeriesCatalogService } from '../services/TemperatureSeriesCatalogService';
import type { TemperatureService } from '../services/TemperatureService';

function createWrapper(): ComponentType<{ children: ReactNode }> {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const catalogService: TemperatureSeriesCatalogService = {
    listSeries: vi.fn(() => Promise.resolve(mockTemperatureSeries)),
  };
  const temperatureService: TemperatureService = {
    fetchDailyMax: vi.fn(() => Promise.resolve(mockDailyMaxHistory)),
  };
  const client = new CogniteClient({
    appId: 'test',
    project: 'jp-demo',
    baseUrl: 'https://cognite.test',
    oidcTokenProvider: async () => 'token',
  });

  return ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <PlannerStateProvider api={null}>
        <HeatWindowPlannerViewModelContext.Provider
          value={{
            useCogniteSdk: () => client,
            catalogServiceFactory: () => catalogService,
            temperatureServiceFactory: () => temperatureService,
            analysisServiceFactory: (ts) => new HeatWindowAnalysisService(ts),
          }}
        >
          {children}
        </HeatWindowPlannerViewModelContext.Provider>
      </PlannerStateProvider>
    </QueryClientProvider>
  );
}

describe(useHeatWindowPlannerViewModel.name, () => {
  it('should load temperature series and recommendations for the default horizon', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useHeatWindowPlannerViewModel(), { wrapper });

    await waitFor(() => expect(result.current.temperatureSeries).toHaveLength(3));

    await act(async () => {
      result.current.selectSeries('ts-temp-north');
    });

    await waitFor(() => expect(result.current.recommendations.length).toBeGreaterThanOrEqual(3));
    expect(result.current.selectedSeries?.externalId).toBe('ts-temp-north');
    expect(result.current.dataQuality?.canRecommend).toBe(true);
  });
});
