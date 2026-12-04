import {
  formatScheduleSummary,
  getAssignmentStatus,
  getDeadlineGroup,
  getTodayIsoWeekday,
} from '../utils/dates';

describe('dates utilities', () => {
  const now = new Date('2026-12-03T12:00:00.000Z'); // Thursday

  test('getAssignmentStatus derives completed, overdue, dueSoon, pending', () => {
    expect(
      getAssignmentStatus(
        { isCompleted: true, deadline: '2026-12-01T12:00:00.000Z' },
        now
      )
    ).toBe('completed');

    expect(
      getAssignmentStatus(
        { isCompleted: false, deadline: '2026-12-03T11:59:00.000Z' },
        now
      )
    ).toBe('overdue');

    expect(
      getAssignmentStatus(
        { isCompleted: false, deadline: '2026-12-05T12:00:00.000Z' },
        now
      )
    ).toBe('dueSoon');

    expect(
      getAssignmentStatus(
        { isCompleted: false, deadline: '2026-12-05T12:01:00.000Z' },
        now
      )
    ).toBe('pending');
  });

  test('getTodayIsoWeekday maps Sunday to 7 and Monday..Saturday to 1..6', () => {
    expect(getTodayIsoWeekday(new Date('2026-12-06T12:00:00.000Z'))).toBe(7); // Sun
    expect(getTodayIsoWeekday(new Date('2026-12-07T12:00:00.000Z'))).toBe(1); // Mon
    expect(getTodayIsoWeekday(now)).toBe(4); // Thu
  });

  test('formatScheduleSummary caps at 2 slots with +N more', () => {
    expect(formatScheduleSummary([])).toBe('No classes scheduled');
    expect(
      formatScheduleSummary([
        { weekday: 1, start: '09:00', end: '10:00' },
        { weekday: 3, start: '11:00', end: '12:00' },
        { weekday: 5, start: '14:00', end: '15:00' },
      ])
    ).toBe('Mon 9:00–10:00 · Wed 11:00–12:00 +1 more');
  });

  test('getDeadlineGroup categorizes completed and overdue', () => {
    expect(
      getDeadlineGroup(
        { isCompleted: true, deadline: '2026-12-01T10:00:00.000Z' },
        now
      )
    ).toBe('Completed');
    expect(
      getDeadlineGroup(
        { isCompleted: false, deadline: '2026-12-02T10:00:00.000Z' },
        now
      )
    ).toBe('Overdue');
  });
});
