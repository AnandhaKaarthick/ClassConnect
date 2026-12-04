import * as Crypto from 'expo-crypto';
import { STORAGE_KEYS } from '../storage/keys';
import { getJson, setJson } from '../storage/storage';
import type { Assignment, ClassSlot, Subject } from '../types';

export interface SubjectInput {
  name: string;
  code: string;
  teacher: string;
  color: string;
  schedule: ClassSlot[];
}

function normalizeSchedule(schedule: ClassSlot[]): ClassSlot[] {
  return schedule.map((slot) => ({
    ...slot,
    room: slot.room.trim(),
  }));
}

export async function loadSubjects(userId: string): Promise<Subject[]> {
  return getJson<Subject[]>(STORAGE_KEYS.subjects(userId), []);
}

export async function createSubject(
  userId: string,
  currentSubjects: Subject[],
  input: SubjectInput
): Promise<Subject[]> {
  const newSubject: Subject = {
    id: Crypto.randomUUID(),
    name: input.name.trim(),
    code: input.code.trim(),
    teacher: input.teacher.trim(),
    color: input.color,
    schedule: normalizeSchedule(input.schedule),
    createdAt: new Date().toISOString(),
  };
  const next = [...currentSubjects, newSubject];
  await setJson(STORAGE_KEYS.subjects(userId), next);
  return next;
}

export async function updateSubject(
  userId: string,
  currentSubjects: Subject[],
  id: string,
  input: SubjectInput
): Promise<Subject[]> {
  const next = currentSubjects.map((subject) =>
    subject.id === id
      ? {
          ...subject,
          name: input.name.trim(),
          code: input.code.trim(),
          teacher: input.teacher.trim(),
          color: input.color,
          schedule: normalizeSchedule(input.schedule),
        }
      : subject
  );
  await setJson(STORAGE_KEYS.subjects(userId), next);
  return next;
}

export async function deleteSubjectCascade(
  userId: string,
  currentSubjects: Subject[],
  currentAssignments: Assignment[],
  subjectId: string
): Promise<{ subjects: Subject[]; assignments: Assignment[] }> {
  const subjects = currentSubjects.filter((s) => s.id !== subjectId);
  const assignments = currentAssignments.filter((a) => a.subjectId !== subjectId);
  await Promise.all([
    setJson(STORAGE_KEYS.subjects(userId), subjects),
    setJson(STORAGE_KEYS.assignments(userId), assignments),
  ]);
  return { subjects, assignments };
}
