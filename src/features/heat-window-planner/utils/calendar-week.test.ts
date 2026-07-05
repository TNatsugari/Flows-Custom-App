import { describe, expect, it } from 'vitest';

import {
  enumerateWeeksInRange,
  getWeekKey,
  getWeekStartMonday,
  toIsoDate,
} from './calendar-week';

describe('calendar-week', () => {
  it('should use Monday as week start', () => {
    const wednesday = new Date('2026-07-15T12:00:00Z');
    const monday = getWeekStartMonday(wednesday);
    expect(monday.getUTCDay()).toBe(1);
    expect(toIsoDate(monday)).toBe('2026-07-13');
  });

  it('should enumerate weeks across a horizon', () => {
    const start = new Date('2026-01-10T00:00:00Z');
    const end = new Date('2026-02-10T00:00:00Z');
    const weeks = enumerateWeeksInRange(start, end);
    expect(weeks.length).toBeGreaterThanOrEqual(4);
    expect(getWeekKey(weeks[0].start)).toMatch(/^\d{4}-W\d{2}$/);
  });
});
