import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CogniteClient } from '@cognite/sdk';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { mockDailyMaxHistory, mockTemperatureSeries } from '@/__mocks__/heat-window.fixtures';

import { PlannerPage } from './PlannerPage';
import {
  HeatWindowPlannerViewModelContext,
} from '../hooks/useHeatWindowPlannerViewModel';
import { PlannerStateProvider } from '../hooks/PlannerStateProvider';
import { HeatWindowAnalysisService } from '../services/HeatWindowAnalysisService';
import type { TemperatureSeriesCatalogService } from '../services/TemperatureSeriesCatalogService';
import type { TemperatureService } from '../services/TemperatureService';

function TestWrapper({ children }: { children: ReactNode }) {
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

  return (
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

describe(PlannerPage.name, () => {
  it('should render the planner shell and complete the happy path', async () => {
    render(<PlannerPage />, { wrapper: TestWrapper });

    expect(screen.getByRole('heading', { name: 'Maintenance Window Planner' })).toBeInTheDocument();
    expect(screen.getByLabelText('Temperature time series')).toBeInTheDocument();
    expect(screen.getByLabelText('Horizon start')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('combobox', { name: 'Temperature time series' }));
    await userEvent.click(await screen.findByRole('option', { name: 'North Plant' }));

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: /Suitable maintenance months/i }),
      ).toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('img', { name: /Historical temperature — North Plant/i }),
      ).toBeInTheDocument(),
    );
  });
});
