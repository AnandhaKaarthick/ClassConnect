import {
  getSessionUser,
  loginUser,
  logoutUser,
  seedDemoAccountIfNeeded,
  seedSampleDataForUser,
  signupUser,
  updateUserProfile,
} from '../services/authService';
import {
  createSubject,
  deleteSubjectCascade,
  loadSubjects,
} from '../services/subjectService';
import {
  createAssignment,
  deleteAssignment,
  loadAssignments,
  restoreAssignment,
  toggleAssignmentComplete,
} from '../services/assignmentService';
import { useThemeStore } from '../stores/useThemeStore';

const mockStore = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItem: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
  removeItem: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

let mockUuidCounter = 0;
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  getRandomBytesAsync: jest.fn(async (len: number) => new Uint8Array(len).fill(7)),
  digestStringAsync: jest.fn(async (_alg: string, input: string) => `hash:${input}`),
  randomUUID: jest.fn(() => `uuid-${++mockUuidCounter}`),
}));

describe('services and theme persistence with mocked AsyncStorage', () => {
  beforeEach(() => {
    mockStore.clear();
    mockUuidCounter = 0;
  });

  test('authService seeds demo account with sample subjects & assignments and supports signup/login/logout', async () => {
    await seedDemoAccountIfNeeded();
    const demoUser = await loginUser('student@classconnect.app', 'Class@123');
    expect(demoUser.email).toBe('student@classconnect.app');

    const demoSubjects = await loadSubjects(demoUser.id);
    const demoAssignments = await loadAssignments(demoUser.id);
    expect(demoSubjects).toHaveLength(5);
    expect(demoAssignments).toHaveLength(8);

    // Calling seedSampleDataForUser again does not duplicate items
    const deduped = await seedSampleDataForUser(demoUser.id);
    expect(deduped.subjects).toHaveLength(5);
    expect(deduped.assignments).toHaveLength(8);

    const session = await getSessionUser();
    expect(session?.id).toBe(demoUser.id);

    await expect(loginUser('student@classconnect.app', 'wrong')).rejects.toThrow(
      'Incorrect email or password'
    );

    const updated = await updateUserProfile(demoUser.id, {
      name: 'Anandha Kaarthick',
      course: 'B.E CSE',
      year: '4th Year',
      college: 'MIT',
    });
    expect(updated.name).toBe('Anandha Kaarthick');

    await logoutUser();
    expect(await getSessionUser()).toBeNull();

    await expect(
      signupUser({
        name: 'Duplicate',
        email: 'student@classconnect.app',
        password: 'Password1',
      })
    ).rejects.toThrow('Account already exists');

    const newUser = await signupUser({
      name: 'New Student',
      email: 'new@classconnect.app',
      password: 'Password1',
    });
    expect(newUser.email).toBe('new@classconnect.app');
    expect(await loadSubjects(newUser.id)).toHaveLength(0);
    expect(await loadAssignments(newUser.id)).toHaveLength(0);

    const seededNewUser = await seedSampleDataForUser(newUser.id);
    expect(seededNewUser.subjects).toHaveLength(5);
    expect(seededNewUser.assignments).toHaveLength(8);
  });

  test('seedDemoAccountIfNeeded merges realistic data even if user already created a custom subject', async () => {
    await seedDemoAccountIfNeeded();
    const demoUser = await loginUser('student@classconnect.app', 'Class@123');
    // Reset to 1 custom subject and clear the v3 flag to simulate an older Expo Go device
    mockStore.set(
      `cc:subjects:${demoUser.id}`,
      JSON.stringify([
        {
          id: 'custom-1',
          name: 'Custom Elective',
          code: 'CS999',
          teacher: 'Prof. Custom',
          color: '#2F5597',
          schedule: [],
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      ])
    );
    mockStore.set(`cc:assignments:${demoUser.id}`, JSON.stringify([]));
    mockStore.delete('cc:demo_data_v3');

    await seedDemoAccountIfNeeded();

    const mergedSubjects = await loadSubjects(demoUser.id);
    const mergedAssignments = await loadAssignments(demoUser.id);
    expect(mergedSubjects).toHaveLength(6);
    expect(mergedAssignments).toHaveLength(8);
  });

  test('subject and assignment services persist CRUD, toggle, undo restore, and cascade delete', async () => {
    const userId = 'user-1';
    const subjects = await createSubject(userId, [], {
      name: 'Algorithms',
      code: 'CS401',
      teacher: 'Dr. Kumar',
      color: '#2F5597',
      schedule: [{ weekday: 1, start: '09:00', end: '10:00', room: 'R101' }],
    });
    expect(subjects).toHaveLength(1);
    expect(await loadSubjects(userId)).toHaveLength(1);

    const { assignments, created } = await createAssignment(userId, [], {
      title: 'DP Worksheet',
      description: 'Solve 5 problems',
      subjectId: subjects[0].id,
      deadline: '2026-12-10T18:00:00.000Z',
    });
    expect(assignments).toHaveLength(1);

    const toggled = await toggleAssignmentComplete(userId, assignments, created.id);
    expect(toggled.updated?.isCompleted).toBe(true);

    const removed = await deleteAssignment(userId, toggled.assignments, created.id);
    expect(removed.assignments).toHaveLength(0);
    expect(removed.deleted?.id).toBe(created.id);

    const restored = await restoreAssignment(userId, removed.assignments, created);
    expect(restored).toHaveLength(1);

    const cascaded = await deleteSubjectCascade(userId, subjects, restored, subjects[0].id);
    expect(cascaded.subjects).toHaveLength(0);
    expect(cascaded.assignments).toHaveLength(0);
    expect(await loadAssignments(userId)).toHaveLength(0);
  });

  test('theme store persists light and dark mode preference', async () => {
    await useThemeStore.getState().loadTheme();
    expect(useThemeStore.getState().mode).toBe('light');

    await useThemeStore.getState().setTheme('dark');
    expect(useThemeStore.getState().mode).toBe('dark');

    useThemeStore.setState({ mode: 'light', isLoaded: false });
    await useThemeStore.getState().loadTheme();
    expect(useThemeStore.getState().mode).toBe('dark');

    await useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().mode).toBe('light');
  });
});
