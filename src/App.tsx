import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { connectToHostApp as connectToHostAppImpl } from '@cognite/app-sdk';
import type { HostAppAPI } from '@cognite/app-sdk';
import { CogniteSdkProvider } from '@cognite/app-sdk/react';

import { PlannerPage } from './features/heat-window-planner/components/PlannerPage';
import { PlannerStateProvider } from './features/heat-window-planner/hooks/PlannerStateProvider';

const loadingFallback = (
  <main className="min-h-screen bg-muted/50 text-foreground">
    <section className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center p-4 sm:p-8">
      <p>Loading project...</p>
    </section>
  </main>
);

const errorFallback = (
  <main className="min-h-screen bg-muted/50 text-foreground">
    <section className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center p-4 sm:p-8">
      <p>Failed to connect to Fusion host</p>
    </section>
  </main>
);

type AppProps = {
  deps?: ComponentProps<typeof CogniteSdkProvider>['deps'];
  connectToHostApp?: typeof connectToHostAppImpl;
};

function App({
  deps,
  connectToHostApp = deps?.connectToHostApp ?? connectToHostAppImpl,
}: AppProps) {
  const [connection, setConnection] = useState<{ api: HostAppAPI; initialState?: string } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    void connectToHostApp({ applicationName: 'mw-planner' }).then((result) => {
      if (!cancelled) {
        setConnection(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [connectToHostApp]);

  return (
    <CogniteSdkProvider loadingFallback={loadingFallback} errorFallback={errorFallback} deps={deps}>
      <PlannerStateProvider api={connection?.api ?? null} initialState={connection?.initialState}>
        <PlannerPage />
      </PlannerStateProvider>
    </CogniteSdkProvider>
  );
}

export default App;
