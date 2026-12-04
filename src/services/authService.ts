import * as Crypto from 'expo-crypto';
import { STORAGE_KEYS } from '../storage/keys';
import { getJson, getString, removeKey, setJson, setString } from '../storage/storage';
import { colors } from '../theme';
import type { Assignment, IsoWeekday, Subject, UserProfile } from '../types';
import { getTodayIsoWeekday } from '../utils/dates';

const DEMO_EMAIL = 'student@classconnect.app';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}${password}`
  );
}

export async function createSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return bytesToHex(bytes);
}

function buildDemoSubjects(now: Date): Subject[] {
  const today = getTodayIsoWeekday(now);
  const altDay1 = (((today % 5) + 1) as IsoWeekday);
  const altDay2 = ((((today + 1) % 5) + 1) as IsoWeekday);
  const altDay3 = ((((today + 2) % 5) + 1) as IsoWeekday);
  const altDay4 = ((((today + 3) % 5) + 1) as IsoWeekday);
  const createdAt = now.toISOString();

  return [
    {
      id: Crypto.randomUUID(),
      name: 'Data Structures & Algorithms',
      code: 'CS301',
      teacher: 'Dr. Meena Nair',
      color: colors.subjectPalette[0],
      schedule: [
        { weekday: today, start: '09:00', end: '10:00', room: 'Room 302' },
        { weekday: altDay1, start: '11:00', end: '12:00', room: 'Room 302' },
      ],
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      name: 'Database Management Systems',
      code: 'CS304',
      teacher: 'Prof. Karthik Raj',
      color: colors.subjectPalette[1],
      schedule: [
        { weekday: today, start: '11:30', end: '12:30', room: 'Lab 104' },
        { weekday: altDay2, start: '10:00', end: '11:00', room: 'Lab 104' },
      ],
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      name: 'Operating Systems',
      code: 'CS302',
      teacher: 'Dr. Priya Verma',
      color: colors.subjectPalette[2],
      schedule: [
        { weekday: today, start: '14:00', end: '15:00', room: 'Room 205' },
        { weekday: altDay3, start: '09:00', end: '10:00', room: 'Room 205' },
      ],
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      name: 'Computer Networks',
      code: 'CS305',
      teacher: 'Prof. Arun Kumar',
      color: colors.subjectPalette[3],
      schedule: [
        { weekday: altDay1, start: '14:00', end: '15:00', room: 'Room 108' },
        { weekday: altDay4, start: '15:15', end: '16:15', room: 'Net Lab' },
      ],
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      name: 'Software Engineering',
      code: 'CS308',
      teacher: 'Dr. Kavitha S.',
      color: colors.subjectPalette[4],
      schedule: [
        { weekday: altDay2, start: '13:30', end: '14:30', room: 'Room 401' },
        { weekday: altDay3, start: '11:00', end: '12:00', room: 'Seminar Hall' },
      ],
      createdAt,
    },
  ];
}

function buildDemoAssignments(subjects: Subject[], now: Date): Assignment[] {
  const [ds, dbms, os, cn, se] = subjects;
  const offsetHours = (hours: number) =>
    new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();
  const createdAt = now.toISOString();

  return [
    {
      id: Crypto.randomUUID(),
      subjectId: os.id,
      title: 'Process Scheduling Gantt Chart',
      description: 'Compare Round-Robin (q=4ms), SJF, and Priority scheduling waiting times.',
      deadline: offsetHours(-18), // Overdue
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: cn.id,
      title: 'TCP/UDP Socket Echo Server',
      description: 'Submit client-server socket program with Wireshark packet capture.',
      deadline: offsetHours(-4), // Overdue
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: ds.id,
      title: 'AVL Tree Rotations Lab',
      description: 'Implement LL, RR, LR, RL rotations and pass all 12 unit tests.',
      deadline: offsetHours(12), // Due Soon
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: dbms.id,
      title: 'ER Diagram & 3NF Normalization',
      description: 'Design schema for campus library and normalize up to BCNF.',
      deadline: offsetHours(30), // Due Soon
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: se.id,
      title: 'SRS Document Draft v1',
      description: 'Complete functional requirements, use-case diagram, and DFD.',
      deadline: offsetHours(72), // Pending
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: dbms.id,
      title: 'SQL Joins & Indexing Worksheet',
      description: 'Solve 15 nested query optimization exercises from Lab Sheet 4.',
      deadline: offsetHours(120), // Pending
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: ds.id,
      title: 'Dijkstra & Bellman-Ford Analysis',
      description: 'Benchmark shortest-path runtimes on sparse vs dense graphs.',
      deadline: offsetHours(168), // Pending
      isCompleted: false,
      createdAt,
    },
    {
      id: Crypto.randomUUID(),
      subjectId: ds.id,
      title: 'Linked List & Stack Evaluator',
      description: 'Infix-to-postfix expression evaluator submitted on portal.',
      deadline: offsetHours(-48),
      isCompleted: true,
      completedAt: offsetHours(-50),
      createdAt,
    },
  ];
}

/**
 * Seeds realistic sample subjects & assignments for any user,
 * skipping subjects whose names already exist to prevent duplicates.
 */
export async function seedSampleDataForUser(userId: string): Promise<{
  subjects: Subject[];
  assignments: Assignment[];
}> {
  const [existingSubjects, existingAssignments] = await Promise.all([
    getJson<Subject[]>(STORAGE_KEYS.subjects(userId), []),
    getJson<Assignment[]>(STORAGE_KEYS.assignments(userId), []),
  ]);

  const now = new Date();
  const templateSubjects = buildDemoSubjects(now);
  const existingByName = new Map<string, Subject>();
  for (const s of existingSubjects) {
    existingByName.set(s.name.trim().toLowerCase(), s);
  }

  const resolvedSubjects: Subject[] = [];
  const addedSubjects: Subject[] = [];
  for (const tmpl of templateSubjects) {
    const match = existingByName.get(tmpl.name.trim().toLowerCase());
    if (match) {
      resolvedSubjects.push(match);
    } else {
      resolvedSubjects.push(tmpl);
      addedSubjects.push(tmpl);
    }
  }

  const templateAssignments = buildDemoAssignments(resolvedSubjects, now);
  const existingTitles = new Set(
    existingAssignments.map((a) => `${a.subjectId}:${a.title.trim().toLowerCase()}`)
  );
  const addedAssignments = templateAssignments.filter(
    (a) => !existingTitles.has(`${a.subjectId}:${a.title.trim().toLowerCase()}`)
  );

  const nextSubjects = [...existingSubjects, ...addedSubjects];
  const nextAssignments = [...existingAssignments, ...addedAssignments];

  await Promise.all([
    setJson(STORAGE_KEYS.subjects(userId), nextSubjects),
    setJson(STORAGE_KEYS.assignments(userId), nextAssignments),
  ]);

  return { subjects: nextSubjects, assignments: nextAssignments };
}

export async function seedDemoAccountIfNeeded(): Promise<void> {
  const users = await getJson<UserProfile[]>(STORAGE_KEYS.users, []);
  let demoUser = users.find((u) => u.email.toLowerCase() === DEMO_EMAIL);

  const alreadySeeded = await getString(STORAGE_KEYS.seeded);
  if (alreadySeeded !== '1' || !demoUser) {
    if (!demoUser) {
      const salt = await createSalt();
      const passwordHash = await hashPassword('Class@123', salt);
      demoUser = {
        id: Crypto.randomUUID(),
        name: 'Demo Student',
        email: DEMO_EMAIL,
        passwordHash,
        salt,
        course: 'B.Tech CSE',
        year: '3rd Year',
        college: 'ClassConnect Institute',
      };
      await setJson(STORAGE_KEYS.users, [...users, demoUser]);
    }
    await setString(STORAGE_KEYS.seeded, '1');
  }

  const demoDataSeeded = await getString(STORAGE_KEYS.demoDataSeeded);
  if (demoDataSeeded !== '1' && demoUser) {
    await seedSampleDataForUser(demoUser.id);
    await setString(STORAGE_KEYS.demoDataSeeded, '1');
  }
}

export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await getJson<UserProfile[]>(STORAGE_KEYS.users, []);
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    throw new Error('Incorrect email or password');
  }

  const candidateHash = await hashPassword(password, user.salt);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Incorrect email or password');
  }

  await setString(STORAGE_KEYS.session, user.id);
  return user;
}

export async function signupUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<UserProfile> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const users = await getJson<UserProfile[]>(STORAGE_KEYS.users, []);
  const duplicate = users.some((u) => u.email.toLowerCase() === normalizedEmail);
  if (duplicate) {
    throw new Error('Account already exists');
  }

  const salt = await createSalt();
  const passwordHash = await hashPassword(input.password, salt);
  const newUser: UserProfile = {
    id: Crypto.randomUUID(),
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    salt,
    course: '',
    year: '',
    college: '',
  };

  await setJson(STORAGE_KEYS.users, [...users, newUser]);
  await setString(STORAGE_KEYS.session, newUser.id);
  return newUser;
}

export async function getSessionUser(): Promise<UserProfile | null> {
  const userId = await getString(STORAGE_KEYS.session);
  if (!userId) {
    return null;
  }
  const users = await getJson<UserProfile[]>(STORAGE_KEYS.users, []);
  const found = users.find((u) => u.id === userId) ?? null;
  if (!found) {
    await removeKey(STORAGE_KEYS.session);
  }
  return found;
}

export async function updateUserProfile(
  userId: string,
  patch: { name: string; course: string; year: string; college: string }
): Promise<UserProfile> {
  const users = await getJson<UserProfile[]>(STORAGE_KEYS.users, []);
  let updatedUser: UserProfile | null = null;
  const nextUsers = users.map((u) => {
    if (u.id !== userId) {
      return u;
    }
    updatedUser = {
      ...u,
      name: patch.name.trim(),
      course: patch.course.trim(),
      year: patch.year.trim(),
      college: patch.college.trim(),
    };
    return updatedUser;
  });

  if (!updatedUser) {
    throw new Error('User not found');
  }

  await setJson(STORAGE_KEYS.users, nextUsers);
  return updatedUser;
}

export async function logoutUser(): Promise<void> {
  await removeKey(STORAGE_KEYS.session);
}
