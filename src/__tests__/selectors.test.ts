import {
  filterAndSortAssignments,
  filterSubjects,
  getAssignmentCounts,
  getPendingCountForSubject,
  getTodayClasses,
  getUpcomingDeadlines,
} from '../utils/selectors';
import type { Assignment, Subject } from '../types';

const subjects: Subject[] = [
  {
    id: 'sub-1',
    name: 'Data Structures',
    code: 'CS301',
    teacher: 'Dr. Meena',
    color: '#2F5597',
    schedule: [
      { weekday: 4, start: '11:00', end: '12:00', room: 'Room 204' },
      { weekday: 1, start: '09:00', end: '10:00', room: 'Room 101' },
    ],
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'sub-2',
    name: 'Database Systems',
    code: 'CS302',
    teacher: 'Prof. Rao',
    color: '#2C7A7B',
    schedule: [{ weekday: 4, start: '09:00', end: '10:00', room: 'Lab 2' }],
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

const assignments: Assignment[] = [
  {
    id: 'a-1',
    subjectId: 'sub-1',
    title: 'Trees Lab',
    description: 'AVL implementation',
    deadline: '2026-12-02T12:00:00.000Z', // overdue
    isCompleted: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'a-2',
    subjectId: 'sub-2',
    title: 'ER Diagram',
    description: 'Normalize schema',
    deadline: '2026-12-04T12:00:00.000Z', // dueSoon
    isCompleted: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'a-3',
    subjectId: 'sub-1',
    title: 'Graphs Quiz',
    description: 'BFS/DFS',
    deadline: '2026-12-01T12:00:00.000Z',
    isCompleted: true,
    completedAt: '2026-12-01T10:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'a-4',
    subjectId: 'sub-2',
    title: 'SQL Joins',
    description: '',
    deadline: '2026-12-10T12:00:00.000Z', // pending
    isCompleted: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('selectors', () => {
  const now = new Date('2026-12-03T12:00:00.000Z'); // Thursday (weekday 4)

  test('getAssignmentCounts returns accurate breakdown', () => {
    expect(getAssignmentCounts(assignments, now)).toEqual({
      all: 4,
      pending: 3,
      completed: 1,
      overdue: 1,
      dueSoon: 1,
    });
  });

  test('getUpcomingDeadlines returns incomplete sorted ascending', () => {
    const upcoming = getUpcomingDeadlines(assignments, 2);
    expect(upcoming.map((a) => a.id)).toEqual(['a-1', 'a-2']);
  });

  test('getTodayClasses returns classes for current weekday sorted by start', () => {
    const todayClasses = getTodayClasses(subjects, now);
    expect(todayClasses.map((item) => item.subject.id)).toEqual(['sub-2', 'sub-1']);
  });

  test('getPendingCountForSubject counts incomplete items', () => {
    expect(getPendingCountForSubject(assignments, 'sub-1')).toBe(1);
    expect(getPendingCountForSubject(assignments, 'sub-2')).toBe(2);
  });

  test('filterSubjects matches name, code, or teacher', () => {
    expect(filterSubjects(subjects, 'meena').map((s) => s.id)).toEqual(['sub-1']);
    expect(filterSubjects(subjects, 'CS302').map((s) => s.id)).toEqual(['sub-2']);
  });

  test('filterAndSortAssignments searches by subject name or title and combines filters', () => {
    const bySubjectSearch = filterAndSortAssignments(assignments, subjects, {
      query: 'database',
      tab: 'pending',
      now,
    });
    expect(bySubjectSearch.map((a) => a.id)).toEqual(['a-2', 'a-4']);

    const overdueOnly = filterAndSortAssignments(assignments, subjects, {
      tab: 'pending',
      overdueOnly: true,
      now,
    });
    expect(overdueOnly.map((a) => a.id)).toEqual(['a-1']);

    const allSorted = filterAndSortAssignments(assignments, subjects, {
      tab: 'all',
      now,
    });
    expect(allSorted.map((a) => a.id)).toEqual(['a-1', 'a-2', 'a-4', 'a-3']);
  });
});
