export type CalendarWeek = {
  weekKey: string;
  start: Date;
  end: Date;
};

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** Monday 00:00 UTC for the week containing `date`. */
export function getWeekStartMonday(date: Date): Date {
  const utc = startOfUtcDay(date);
  const day = utc.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addUtcDays(utc, diff);
}

export function getWeekEndSunday(weekStartMonday: Date): Date {
  return addUtcDays(weekStartMonday, 6);
}

export function getWeekKey(weekStartMonday: Date): string {
  const year = weekStartMonday.getUTCFullYear();
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const jan1Monday = getWeekStartMonday(jan1);
  const weekIndex =
    Math.floor((weekStartMonday.getTime() - jan1Monday.getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;
  return `${year}-W${pad2(Math.max(1, weekIndex))}`;
}

export function enumerateWeeksInRange(start: Date, end: Date): CalendarWeek[] {
  const weeks: CalendarWeek[] = [];
  let cursor = getWeekStartMonday(start);
  const endUtc = startOfUtcDay(end);

  while (cursor <= endUtc) {
    const weekEnd = getWeekEndSunday(cursor);
    weeks.push({
      weekKey: getWeekKey(cursor),
      start: new Date(cursor),
      end: weekEnd,
    });
    cursor = addUtcDays(cursor, 7);
  }

  return weeks;
}

export function findWeekContaining(date: Date, weeks: CalendarWeek[]): CalendarWeek | undefined {
  const target = startOfUtcDay(date).getTime();
  return weeks.find((week) => target >= week.start.getTime() && target <= week.end.getTime());
}

export function defaultHorizonEnd(start: Date): Date {
  const end = new Date(start);
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  return end;
}
