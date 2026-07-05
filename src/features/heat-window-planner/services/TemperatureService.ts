export type DailyMaxPoint = {
  date: string;
  maxCelsius: number;
};

export interface TemperatureService {
  fetchDailyMax(timeSeriesExternalId: string, start: Date, end: Date): Promise<DailyMaxPoint[]>;
}
