import { cdfBindings } from '../config/cdf-bindings';

export function maintenanceTemperatureMinCelsius(): number {
  return cdfBindings.maintenanceTemperatureMinCelsius;
}

export function maintenanceTemperatureMaxCelsius(): number {
  return cdfBindings.maintenanceTemperatureMaxCelsius;
}

export function isSuitableMaintenanceTemperature(celsius: number): boolean {
  return (
    celsius >= cdfBindings.maintenanceTemperatureMinCelsius &&
    celsius <= cdfBindings.maintenanceTemperatureMaxCelsius
  );
}

export function maintenanceTemperatureRangeLabel(): string {
  return `${cdfBindings.maintenanceTemperatureMinCelsius}–${cdfBindings.maintenanceTemperatureMaxCelsius}°C`;
}
