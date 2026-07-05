import { Input, Label } from '@cognite/aura/components';

import { useHeatWindowPlannerViewModel } from '../hooks/useHeatWindowPlannerViewModel';

export function HorizonPicker() {
  const { horizonStart, horizonEnd, setHorizon } = useHeatWindowPlannerViewModel();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="horizon-start">Horizon start</Label>
        <Input
          id="horizon-start"
          type="date"
          value={horizonStart}
          onChange={(event) => setHorizon(event.target.value, horizonEnd)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="horizon-end">Horizon end</Label>
        <Input
          id="horizon-end"
          type="date"
          value={horizonEnd}
          onChange={(event) => setHorizon(horizonStart, event.target.value)}
        />
      </div>
    </div>
  );
}
