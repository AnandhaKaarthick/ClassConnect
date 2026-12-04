export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  course: string;
  year: string;
  college: string;
}

export interface ClassSlot {
  weekday: IsoWeekday;
  start: string; // "HH:mm"
  end: string;   // "HH:mm"
  room: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  teacher: string;
  color: string;
  schedule: ClassSlot[];
  createdAt: string; // ISO
}

export interface Assignment {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  deadline: string; // ISO datetime
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
}

export type AssignmentStatus = 'pending' | 'dueSoon' | 'overdue' | 'completed';
