import * as Crypto from 'expo-crypto';
import { STORAGE_KEYS } from '../storage/keys';
import { getJson, setJson } from '../storage/storage';
import type { Assignment } from '../types';

export interface AssignmentInput {
  title: string;
  description: string;
  subjectId: string;
  deadline: string;
  isCompleted?: boolean;
}

export async function loadAssignments(userId: string): Promise<Assignment[]> {
  return getJson<Assignment[]>(STORAGE_KEYS.assignments(userId), []);
}

export async function createAssignment(
  userId: string,
  currentAssignments: Assignment[],
  input: AssignmentInput
): Promise<{ assignments: Assignment[]; created: Assignment }> {
  const isCompleted = Boolean(input.isCompleted);
  const created: Assignment = {
    id: Crypto.randomUUID(),
    subjectId: input.subjectId,
    title: input.title.trim(),
    description: input.description.trim(),
    deadline: input.deadline,
    isCompleted,
    completedAt: isCompleted ? new Date().toISOString() : undefined,
    createdAt: new Date().toISOString(),
  };
  const assignments = [...currentAssignments, created];
  await setJson(STORAGE_KEYS.assignments(userId), assignments);
  return { assignments, created };
}

export async function updateAssignment(
  userId: string,
  currentAssignments: Assignment[],
  id: string,
  input: AssignmentInput
): Promise<Assignment[]> {
  const next = currentAssignments.map((item) => {
    if (item.id !== id) {
      return item;
    }
    const isCompleted =
      input.isCompleted !== undefined ? input.isCompleted : item.isCompleted;
    const completedAt = isCompleted
      ? item.completedAt ?? new Date().toISOString()
      : undefined;
    return {
      ...item,
      title: input.title.trim(),
      description: input.description.trim(),
      subjectId: input.subjectId,
      deadline: input.deadline,
      isCompleted,
      completedAt,
    };
  });
  await setJson(STORAGE_KEYS.assignments(userId), next);
  return next;
}

export async function toggleAssignmentComplete(
  userId: string,
  currentAssignments: Assignment[],
  id: string
): Promise<{ assignments: Assignment[]; updated: Assignment | null }> {
  let updated: Assignment | null = null;
  const assignments = currentAssignments.map((item) => {
    if (item.id !== id) {
      return item;
    }
    const nextCompleted = !item.isCompleted;
    updated = {
      ...item,
      isCompleted: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : undefined,
    };
    return updated;
  });
  await setJson(STORAGE_KEYS.assignments(userId), assignments);
  return { assignments, updated };
}

export async function deleteAssignment(
  userId: string,
  currentAssignments: Assignment[],
  id: string
): Promise<{ assignments: Assignment[]; deleted: Assignment | null }> {
  const deleted = currentAssignments.find((item) => item.id === id) ?? null;
  const assignments = currentAssignments.filter((item) => item.id !== id);
  await setJson(STORAGE_KEYS.assignments(userId), assignments);
  return { assignments, deleted };
}

export async function restoreAssignment(
  userId: string,
  currentAssignments: Assignment[],
  assignment: Assignment
): Promise<Assignment[]> {
  if (currentAssignments.some((item) => item.id === assignment.id)) {
    return currentAssignments;
  }
  const assignments = [...currentAssignments, assignment];
  await setJson(STORAGE_KEYS.assignments(userId), assignments);
  return assignments;
}
