import type { HostAppAPI } from '@cognite/app-sdk';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { PlannerHostState } from '../types/heat-window';
import { cdfBindings } from '../config/cdf-bindings';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readSelectedSeriesExternalId(value: Record<string, unknown>): string | null {
  if (typeof value.selectedSeriesExternalId === 'string') {
    return value.selectedSeriesExternalId;
  }
  if (typeof value.selectedFacilityExternalId === 'string') {
    return value.selectedFacilityExternalId;
  }
  return null;
}

function isPlannerHostState(value: unknown): value is PlannerHostState {
  if (!isRecord(value)) {
    return false;
  }
  return (
    'horizonStart' in value &&
    'horizonEnd' in value &&
    typeof value.horizonStart === 'string' &&
    typeof value.horizonEnd === 'string'
  );
}

export function createDefaultPlannerState(): PlannerHostState {
  return {
    selectedSeriesExternalId: null,
    horizonStart: cdfBindings.defaultHorizonStart,
    horizonEnd: cdfBindings.defaultHorizonEnd,
  };
}

export function parsePlannerHostState(initialState: string | undefined): PlannerHostState {
  const defaults = createDefaultPlannerState();
  if (!initialState) {
    return defaults;
  }
  try {
    const parsed: unknown = JSON.parse(initialState);
    if (!isPlannerHostState(parsed)) {
      return defaults;
    }
    return {
      ...defaults,
      ...parsed,
      selectedSeriesExternalId: readSelectedSeriesExternalId(parsed),
    };
  } catch {
    return defaults;
  }
}

type PlannerStateContextValue = {
  state: PlannerHostState;
  setState: (updater: (current: PlannerHostState) => PlannerHostState) => void;
  api: HostAppAPI | null;
};

const PlannerStateContext = createContext<PlannerStateContextValue | null>(null);

type PlannerStateProviderProps = {
  api: HostAppAPI | null;
  initialState?: string;
  children: ReactNode;
};

export function PlannerStateProvider({ api, initialState, children }: PlannerStateProviderProps) {
  const [state, setInternalState] = useState<PlannerHostState>(() =>
    parsePlannerHostState(initialState),
  );

  const setState = useCallback(
    (updater: (current: PlannerHostState) => PlannerHostState) => {
      setInternalState((current) => {
        const next = updater(current);
        void api?.syncInternalState(JSON.stringify(next));
        return next;
      });
    },
    [api],
  );

  const value = useMemo(() => ({ state, setState, api }), [state, setState, api]);

  return <PlannerStateContext.Provider value={value}>{children}</PlannerStateContext.Provider>;
}

export function usePlannerState(): PlannerStateContextValue {
  const context = useContext(PlannerStateContext);
  if (!context) {
    throw new Error('usePlannerState must be used within PlannerStateProvider');
  }
  return context;
}
