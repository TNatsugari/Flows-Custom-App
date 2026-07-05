import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CogniteClient } from '@cognite/sdk';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { mockDailyMaxHistory, mockTemperatureSeries } from '@/__mocks__/heat-window.fixtures';

import { HistoricalTemperatureChart } from './HistoricalTemperatureChart';
import { TemperatureSeriesPicker } from './TemperatureSeriesPicker';
import {
  HeatWindowPlannerViewModelContext,
} from '../hooks/useHeatWindowPlannerViewModel';
import { PlannerStateProvider } from '../hooks/PlannerStateProvider';
import { HeatWindowAnalysisService } from '../services/HeatWindowAnalysisService';
import type { TemperatureSeriesCatalogService } from '../services/TemperatureSeriesCatalogService';
import type { DailyMaxPoint, TemperatureService } from '../services/TemperatureService';

function TestWrapper({
  children,
  temperatureService,
}: {
  children: ReactNode;
  temperatureService?: TemperatureService;
}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const catalogService: TemperatureSeriesCatalogService = {
    listSeries: vi.fn(() => Promise.resolve(mockTemperatureSeries)),
  };
  const resolvedTemperatureService: TemperatureService =
    temperatureService ?? {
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
            temperatureServiceFactory: () => resolvedTemperatureService,
            analysisServiceFactory: (ts) => new HeatWindowAnalysisService(ts),
          }}
        >
          {children}
        </HeatWindowPlannerViewModelContext.Provider>
      </PlannerStateProvider>
    </QueryClientProvider>
  );
}

describe(HistoricalTemperatureChart.name, () => {
  it('should render nothing until a temperature series is selected', () => {
    const { container } = render(<HistoricalTemperatureChart />, { wrapper: TestWrapper });
    expect(container).toBeEmptyDOMElement();
  });

  it('should show a loading state while historical data is fetched', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn<() => Promise<DailyMaxPoint[]>>(() => new Promise(() => undefined)),
    };

    render(
      <>
        <TemperatureSeriesPicker />
        <HistoricalTemperatureChart />
      </>,
      {
        wrapper: ({ children }) => (
          <TestWrapper temperatureService={temperatureService}>{children}</TestWrapper>
        ),
      },
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'Temperature time series' }));
    await userEvent.click(await screen.findByRole('option', { name: 'North Plant' }));

    expect(await screen.findByText(/Loading historical temperature/i)).toBeInTheDocument();
  });

  it('should render the chart after historical data loads', async () => {
    render(
      <>
        <TemperatureSeriesPicker />
        <HistoricalTemperatureChart />
      </>,
      { wrapper: TestWrapper },
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'Temperature time series' }));
    await userEvent.click(await screen.findByRole('option', { name: 'North Plant' }));

    await waitFor(() =>
      expect(
        screen.getByRole('img', { name: /Historical temperature — North Plant/i }),
      ).toBeInTheDocument(),
    );
  });

  it('should show an error alert when historical fetch fails', async () => {
    const temperatureService: TemperatureService = {
      fetchDailyMax: vi.fn(() => Promise.reject(new Error('CDF unavailable'))),
    };

    render(
      <>
        <TemperatureSeriesPicker />
        <HistoricalTemperatureChart />
      </>,
      {
        wrapper: ({ children }) => (
          <TestWrapper temperatureService={temperatureService}>{children}</TestWrapper>
        ),
      },
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'Temperature time series' }));
    await userEvent.click(await screen.findByRole('option', { name: 'North Plant' }));

    expect(await screen.findByText('CDF unavailable')).toBeInTheDocument();
  });
});
