import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import type { Assignment, AssignmentStatus, IsoWeekday } from '../types';

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

export const WEEKDAY_SHORT: Record<IsoWeekday, string> = {
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
  7: 'Sun',
};

export const WEEKDAY_OPTIONS: { value: IsoWeekday; label: string }[] = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
];

/**
 * Derives assignment status on the fly (never persisted).
 */
export function getAssignmentStatus(
  assignment: Pick<Assignment, 'isCompleted' | 'deadline'>,
  now: Date = new Date()
): AssignmentStatus {
  if (assignment.isCompleted) {
    return 'completed';
  }
  const deadlineMs = new Date(assignment.deadline).getTime();
  const nowMs = now.getTime();
  if (Number.isNaN(deadlineMs)) {
    return 'pending';
  }
  if (deadlineMs < nowMs) {
    return 'overdue';
  }
  if (deadlineMs - nowMs <= FORTY_EIGHT_HOURS_MS) {
    return 'dueSoon';
  }
  return 'pending';
}

export function getTodayIsoWeekday(now: Date = new Date()): IsoWeekday {
  const day = now.getDay(); // 0 = Sunday .. 6 = Saturday
  return (day === 0 ? 7 : day) as IsoWeekday;
}

export function formatDashboardDate(date: Date = new Date()): string {
  return format(date, 'EEEE, d MMM');
}

export function formatDeadline(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }
  return format(date, 'EEE, d MMM · h:mm a');
}

export function formatTime24(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    return hhmm;
  }
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function formatTimeRange(start: string, end: string): string {
  return `${formatTime24(start)}–${formatTime24(end)}`;
}

export function formatScheduleSummary(
  schedule: { weekday: IsoWeekday; start: string; end: string }[]
): string {
  if (schedule.length === 0) {
    return 'No classes scheduled';
  }
  const preview = schedule
    .slice(0, 2)
    .map((slot) => `${WEEKDAY_SHORT[slot.weekday]} ${formatTimeRange(slot.start, slot.end)}`)
    .join(' · ');
  if (schedule.length > 2) {
    return `${preview} +${schedule.length - 2} more`;
  }
  return preview;
}

export type DeadlineGroup =
  | 'Overdue'
  | 'Today'
  | 'Tomorrow'
  | 'This week'
  | 'Later'
  | 'Completed';

export function getDeadlineGroup(
  assignment: Pick<Assignment, 'isCompleted' | 'deadline'>,
  now: Date = new Date()
): DeadlineGroup {
  if (assignment.isCompleted) {
    return 'Completed';
  }
  const date = new Date(assignment.deadline);
  if (Number.isNaN(date.getTime())) {
    return 'Later';
  }
  if (date.getTime() < now.getTime()) {
    return 'Overdue';
  }
  if (isToday(date)) {
    return 'Today';
  }
  if (isTomorrow(date)) {
    return 'Tomorrow';
  }
  if (isThisWeek(date, { weekStartsOn: 1 })) {
    return 'This week';
  }
  return 'Later';
}
