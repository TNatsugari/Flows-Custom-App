import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HostAppAPI, ConnectToHostAppResult } from '@cognite/app-sdk';
import { CogniteClient } from '@cognite/sdk';
import type { ComponentProps, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { mockDailyMaxHistory, mockTemperatureSeries } from '@/__mocks__/heat-window.fixtures';

import App from './App';
import {
  HeatWindowPlannerViewModelContext,
} from './features/heat-window-planner/hooks/useHeatWindowPlannerViewModel';
import type { TemperatureSeriesCatalogService } from './features/heat-window-planner/services/TemperatureSeriesCatalogService';
import type { TemperatureService } from './features/heat-window-planner/services/TemperatureService';
import { HeatWindowAnalysisService } from './features/heat-window-planner/services/HeatWindowAnalysisService';

type AppDeps = NonNullable<ComponentProps<typeof App>['deps']>;

function makeApi(): HostAppAPI {
  return {
    getProject: vi.fn<HostAppAPI['getProject']>(() => Promise.resolve('jp-demo')),
    getBaseUrl: vi.fn<HostAppAPI['getBaseUrl']>(() => Promise.resolve('https://cognite.test')),
    getAccessToken: vi.fn<HostAppAPI['getAccessToken']>(() => Promise.resolve('test-token')),
    getAppId: vi.fn<HostAppAPI['getAppId']>(() => Promise.resolve('test-app-id')),
    syncInternalState: vi.fn<HostAppAPI['syncInternalState']>(() => Promise.resolve(true)),
    navigateInternal: vi.fn<HostAppAPI['navigateInternal']>(() => Promise.resolve(true)),
    navigateExternal: vi.fn<HostAppAPI['navigateExternal']>(() => Promise.resolve(true)),
    registerAgentServer: vi.fn<HostAppAPI['registerAgentServer']>(() => Promise.resolve()),
    unregisterAgentServer: vi.fn<HostAppAPI['unregisterAgentServer']>(() => Promise.resolve()),
    sendAgentLayoutMode: vi.fn<HostAppAPI['sendAgentLayoutMode']>(() => Promise.resolve()),
    sendAgentMessage: vi.fn<HostAppAPI['sendAgentMessage']>(() => Promise.resolve()),
    sendAgentTheme: vi.fn<HostAppAPI['sendAgentTheme']>(() => Promise.resolve()),
  };
}

function makeLoadingDeps(): AppDeps {
  return {
    connectToHostApp: vi.fn<AppDeps['connectToHostApp']>(() => new Promise<ConnectToHostAppResult>(() => undefined)),
    createClient: vi.fn<AppDeps['createClient']>((config) => new CogniteClient(config)),
  };
}

function makeConnectedDeps(api = makeApi()): AppDeps {
  return {
    connectToHostApp: vi.fn<AppDeps['connectToHostApp']>(() => Promise.resolve({ api })),
    createClient: vi.fn<AppDeps['createClient']>((config) => new CogniteClient(config)),
  };
}

function TestProviders({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const catalogService: TemperatureSeriesCatalogService = {
    listSeries: vi.fn(() => Promise.resolve(mockTemperatureSeries)),
  };
  const temperatureService: TemperatureService = {
    fetchDailyMax: vi.fn(() => Promise.resolve(mockDailyMaxHistory)),
  };

  return (
    <QueryClientProvider client={queryClient}>
      <HeatWindowPlannerViewModelContext.Provider
        value={{
          useCogniteSdk: () => new CogniteClient({ appId: 'test', project: 'jp-demo', baseUrl: 'https://cognite.test', oidcTokenProvider: async () => 'token' }),
          catalogServiceFactory: () => catalogService,
          temperatureServiceFactory: () => temperatureService,
          analysisServiceFactory: (ts) => new HeatWindowAnalysisService(ts),
        }}
      >
        {children}
      </HeatWindowPlannerViewModelContext.Provider>
    </QueryClientProvider>
  );
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state', () => {
    render(<App deps={makeLoadingDeps()} />);
    expect(screen.getByText('Loading project...')).toBeInTheDocument();
  });

  it('renders maintenance window planner', async () => {
    render(
      <TestProviders>
        <App deps={makeConnectedDeps()} />
      </TestProviders>,
    );
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Maintenance Window Planner' })).toBeInTheDocument(),
    );
    expect(screen.getByLabelText('Temperature time series')).toBeInTheDocument();
  });

  it('syncs planner state when series selection changes', async () => {
    const api = makeApi();
    render(
      <TestProviders>
        <App deps={makeConnectedDeps(api)} />
      </TestProviders>,
    );
    await waitFor(() => expect(screen.getByLabelText('Temperature time series')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('combobox', { name: 'Temperature time series' }));
    await userEvent.click(await screen.findByRole('option', { name: 'North Plant' }));

    await waitFor(() =>
      expect(api.syncInternalState).toHaveBeenCalledWith(
        expect.stringContaining('"selectedSeriesExternalId":"ts-temp-north"'),
      ),
    );
  });
});
