import { render, screen, act } from '@testing-library/react';
import type { HostAppAPI } from '@cognite/app-sdk';
import { describe, expect, it, vi } from 'vitest';

import {
  createDefaultPlannerState,
  parsePlannerHostState,
  PlannerStateProvider,
  usePlannerState,
} from './PlannerStateProvider';

function StateReader() {
  const { state } = usePlannerState();
  return (
    <div>
      <span data-testid="series">{state.selectedSeriesExternalId ?? 'none'}</span>
      <span data-testid="start">{state.horizonStart}</span>
      <span data-testid="end">{state.horizonEnd}</span>
    </div>
  );
}

function makeApi(): HostAppAPI {
  return {
    getProject: vi.fn(() => Promise.resolve('jp-demo')),
    getBaseUrl: vi.fn(() => Promise.resolve('https://cognite.test')),
    getAccessToken: vi.fn(() => Promise.resolve('token')),
    getAppId: vi.fn(() => Promise.resolve('app')),
    syncInternalState: vi.fn(() => Promise.resolve(true)),
    navigateInternal: vi.fn(() => Promise.resolve(true)),
    navigateExternal: vi.fn(() => Promise.resolve(true)),
    registerAgentServer: vi.fn(() => Promise.resolve()),
    unregisterAgentServer: vi.fn(() => Promise.resolve()),
    sendAgentLayoutMode: vi.fn(() => Promise.resolve()),
    sendAgentMessage: vi.fn(() => Promise.resolve()),
    sendAgentTheme: vi.fn(() => Promise.resolve()),
  };
}

describe(parsePlannerHostState.name, () => {
  it('should return defaults when initial state is missing', () => {
    expect(parsePlannerHostState(undefined)).toEqual(createDefaultPlannerState());
  });

  it('should migrate legacy selectedFacilityExternalId values', () => {
    const parsed = parsePlannerHostState(
      JSON.stringify({
        selectedFacilityExternalId: 'legacy-series',
        horizonStart: '2023-01-01',
        horizonEnd: '2024-01-01',
      }),
    );

    expect(parsed.selectedSeriesExternalId).toBe('legacy-series');
    expect(parsed.horizonStart).toBe('2023-01-01');
    expect(parsed.horizonEnd).toBe('2024-01-01');
  });

  it('should fall back to defaults for invalid JSON', () => {
    expect(parsePlannerHostState('{not-json')).toEqual(createDefaultPlannerState());
  });

  it('should fall back to defaults for invalid shapes', () => {
    expect(parsePlannerHostState(JSON.stringify({ page: 'planner' }))).toEqual(
      createDefaultPlannerState(),
    );
  });
});

describe(PlannerStateProvider.name, () => {
  it('should sync planner state changes to the host API', () => {
    const api = makeApi();

    render(
      <PlannerStateProvider api={api}>
        <StateReader />
        <StateUpdater />
      </PlannerStateProvider>,
    );

    expect(screen.getByTestId('series')).toHaveTextContent('none');

    act(() => {
      screen.getByRole('button', { name: 'select-series' }).click();
    });

    expect(api.syncInternalState).toHaveBeenCalledWith(
      expect.stringContaining('"selectedSeriesExternalId":"ts-temp-north"'),
    );
  });
});

function StateUpdater() {
  const { setState } = usePlannerState();
  return (
    <button
      type="button"
      onClick={() =>
        setState((current) => ({ ...current, selectedSeriesExternalId: 'ts-temp-north' }))
      }
    >
      select-series
    </button>
  );
}
