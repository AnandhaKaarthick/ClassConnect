import type { Assignment, ClassSlot, Subject } from '../types';
import { getAssignmentStatus, getTodayIsoWeekday } from './dates';

export interface TodayClassItem {
  subject: Subject;
  slot: ClassSlot;
}

export interface AssignmentCounts {
  all: number;
  pending: number;
  completed: number;
  overdue: number;
  dueSoon: number;
}

export type AssignmentTab = 'all' | 'pending' | 'completed';

export interface AssignmentFilterOptions {
  query?: string;
  subjectId?: string | null;
  tab?: AssignmentTab;
  overdueOnly?: boolean;
  now?: Date;
}

export function getUpcomingDeadlines(
  assignments: Assignment[],
  limit = 5
): Assignment[] {
  return assignments
    .filter((a) => !a.isCompleted)
    .slice()
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, limit);
}

export function getTodayClasses(
  subjects: Subject[],
  now: Date = new Date()
): TodayClassItem[] {
  const today = getTodayIsoWeekday(now);
  const items: TodayClassItem[] = [];
  for (const subject of subjects) {
    for (const slot of subject.schedule) {
      if (slot.weekday === today) {
        items.push({ subject, slot });
      }
    }
  }
  return items.sort((a, b) => a.slot.start.localeCompare(b.slot.start));
}

export function getAssignmentCounts(
  assignments: Assignment[],
  now: Date = new Date()
): AssignmentCounts {
  let pending = 0;
  let completed = 0;
  let overdue = 0;
  let dueSoon = 0;

  for (const assignment of assignments) {
    const status = getAssignmentStatus(assignment, now);
    if (status === 'completed') {
      completed += 1;
    } else {
      pending += 1;
      if (status === 'overdue') {
        overdue += 1;
      } else if (status === 'dueSoon') {
        dueSoon += 1;
      }
    }
  }

  return {
    all: assignments.length,
    pending,
    completed,
    overdue,
    dueSoon,
  };
}

export function getPendingCountForSubject(
  assignments: Assignment[],
  subjectId: string
): number {
  let count = 0;
  for (const assignment of assignments) {
    if (assignment.subjectId === subjectId && !assignment.isCompleted) {
      count += 1;
    }
  }
  return count;
}

export function filterSubjects(subjects: Subject[], query: string): Subject[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return subjects;
  }
  return subjects.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.teacher.toLowerCase().includes(q)
  );
}

export function filterAndSortAssignments(
  assignments: Assignment[],
  subjects: Subject[],
  options: AssignmentFilterOptions = {}
): Assignment[] {
  const {
    query = '',
    subjectId = null,
    tab = 'all',
    overdueOnly = false,
    now = new Date(),
  } = options;

  const q = query.trim().toLowerCase();
  const subjectNameMap = new Map<string, string>();
  for (const subject of subjects) {
    subjectNameMap.set(subject.id, subject.name.toLowerCase());
  }

  const filtered = assignments.filter((assignment) => {
    if (tab === 'pending' && assignment.isCompleted) {
      return false;
    }
    if (tab === 'completed' && !assignment.isCompleted) {
      return false;
    }
    if (overdueOnly && getAssignmentStatus(assignment, now) !== 'overdue') {
      return false;
    }
    if (subjectId && assignment.subjectId !== subjectId) {
      return false;
    }
    if (q) {
      const titleMatch = assignment.title.toLowerCase().includes(q);
      const subjectMatch = (subjectNameMap.get(assignment.subjectId) ?? '').includes(q);
      if (!titleMatch && !subjectMatch) {
        return false;
      }
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (tab === 'all' && a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
}
