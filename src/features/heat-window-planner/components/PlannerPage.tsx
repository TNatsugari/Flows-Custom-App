import { Card, CardContent, CardDescription, CardHeader, CardTitle, Separator } from '@cognite/aura/components';

import { HistoricalTemperatureChart } from './HistoricalTemperatureChart';
import { HorizonPicker } from './HorizonPicker';
import { SuitableMaintenanceMonthsPanel } from './SuitableMaintenanceMonthsPanel';
import { TemperatureSeriesPicker } from './TemperatureSeriesPicker';

export function PlannerPage() {
  return (
    <main className="min-h-screen bg-muted/50 text-foreground">
      <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 sm:p-8">
        <Card>
          <CardHeader>
            <CardTitle as="h1">Maintenance Window Planner</CardTitle>
            <CardDescription>
              Pick a temperature time series, review historical trends, and see which months are
              suitable for maintenance.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <TemperatureSeriesPicker />
            <HorizonPicker />
            <Separator />
            <HistoricalTemperatureChart />
            <Separator />
            <SuitableMaintenanceMonthsPanel />
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
