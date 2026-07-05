import { describe, expect, it } from 'vitest';

import { isSuitableMaintenanceTemperature } from './maintenance-temperature';

describe('maintenance-temperature', () => {
  it('should accept temperatures between 10 and 25 degrees inclusive', () => {
    expect(isSuitableMaintenanceTemperature(10)).toBe(true);
    expect(isSuitableMaintenanceTemperature(20)).toBe(true);
    expect(isSuitableMaintenanceTemperature(25)).toBe(true);
  });

  it('should reject temperatures outside the maintenance range', () => {
    expect(isSuitableMaintenanceTemperature(9.9)).toBe(false);
    expect(isSuitableMaintenanceTemperature(25.1)).toBe(false);
  });
});
