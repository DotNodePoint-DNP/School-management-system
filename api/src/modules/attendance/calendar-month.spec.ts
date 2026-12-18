import 'reflect-metadata';
import { describe, expect, it, vi } from 'vitest';
import { CalendarService } from './calendar.service.js';

describe('dashboard calendar month', () => {
  const date = (day: string) => new Date(day + 'T00:00:00Z');
  const events = vi.fn().mockResolvedValue([]);
  const service = new CalendarService({
    academicYear: { findMany: async () => [{
      startDate: date('2024-02-02'), endDate: date('2024-02-29'),
      weeklyOffDays: [6],
      calendarEntries: [
        { date: date('2024-02-03'), kind: 'WORKING_DAY', name: 'Make-up Saturday' },
        { date: date('2024-02-05'), kind: 'HOLIDAY', name: 'School holiday' },
      ],
    }] },
    websiteEvent: { findMany: events },
  } as never, {} as never, {} as never);

  it('respects year boundaries and exceptions on a leap-year month', async () => {
    const { days } = await service.month('2024-02');
    expect(days).toHaveLength(29);
    expect(days[0].kind).toBeNull();
    expect(days[2].kind).toBe('WORKING_DAY');
    expect(days[4].name).toBe('School holiday');
    expect(days[9].kind).toBe('WEEKLY_OFF');
    expect(days[28]).toMatchObject({ ad: '2024-02-29', kind: 'SCHOOL_DAY' });
    expect(days[28].bs).toBeTruthy();
    const start = new Date('2024-01-31T18:15:00Z');
    expect(events).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        published: true, startsAt: { lt: new Date('2024-02-29T18:15:00Z') },
        OR: [{ startsAt: { gte: start } }, { endsAt: { gte: start } }],
      },
    }));
  });

  it('rejects invalid months', async () => {
    await expect(service.month('2024-13')).rejects.toThrow();
  });
});
