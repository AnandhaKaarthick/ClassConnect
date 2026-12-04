import type { ClassSlot } from '../types';

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email is required';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Name is required';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters';
  }
  return null;
}

export function validateSubjectName(
  name: string,
  existingNames: string[],
  currentName?: string
): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Subject name is required';
  }
  const normalized = trimmed.toLowerCase();
  const normalizedCurrent = currentName?.trim().toLowerCase();
  const duplicate = existingNames.some(
    (item) =>
      item.trim().toLowerCase() === normalized &&
      item.trim().toLowerCase() !== normalizedCurrent
  );
  if (duplicate) {
    return 'A subject with this name already exists';
  }
  return null;
}

export function toMinutes(time: string): number {
  const match = TIME_REGEX.exec(time.trim());
  if (!match) {
    return -1;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function validateClassSlot(slot: ClassSlot): string | null {
  const startMin = toMinutes(slot.start);
  const endMin = toMinutes(slot.end);
  if (startMin < 0 || endMin < 0) {
    return 'Enter valid start and end times';
  }
  if (endMin <= startMin) {
    return 'End time must be after start time';
  }
  return null;
}

export function validateAssignmentInput(input: {
  title: string;
  subjectId: string;
  deadline: string;
}): { title: string | null; subjectId: string | null; deadline: string | null } {
  const titleError = input.title.trim() ? null : 'Title is required';
  const subjectError = input.subjectId.trim() ? null : 'Choose a subject';
  const parsedDate = input.deadline ? new Date(input.deadline) : null;
  const deadlineError =
    parsedDate && !Number.isNaN(parsedDate.getTime()) ? null : 'Pick a deadline';
  return {
    title: titleError,
    subjectId: subjectError,
    deadline: deadlineError,
  };
}
