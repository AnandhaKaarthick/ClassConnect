import { create } from 'zustand';
import {
  getSessionUser,
  loginUser,
  logoutUser,
  seedDemoAccountIfNeeded,
  seedSampleDataForUser,
  signupUser,
  updateUserProfile,
} from '../services/authService';
import type { UserProfile } from '../types';
import { useAssignmentStore } from './useAssignmentStore';
import { useSubjectStore } from './useSubjectStore';

interface AuthState {
  user: UserProfile | null;
  isInitialized: boolean;
  isLoading: boolean;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (input: { name: string; email: string; password: string }) => Promise<void>;
  updateProfile: (patch: {
    name: string;
    course: string;
    year: string;
    college: string;
  }) => Promise<void>;
  loadSampleData: () => Promise<void>;
  logout: () => Promise<void>;
}

async function hydrateUserData(userId: string): Promise<void> {
  await Promise.all([
    useSubjectStore.getState().loadForUser(userId),
    useAssignmentStore.getState().loadForUser(userId),
  ]);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitialized: false,
  isLoading: false,

  bootstrap: async () => {
    await seedDemoAccountIfNeeded();
    const sessionUser = await getSessionUser();
    if (sessionUser) {
      await hydrateUserData(sessionUser.id);
    }
    set({ user: sessionUser, isInitialized: true });
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      await seedDemoAccountIfNeeded();
      const user = await loginUser(email, password);
      await hydrateUserData(user.id);
      set({ user, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signup: async (input) => {
    set({ isLoading: true });
    try {
      const user = await signupUser(input);
      await hydrateUserData(user.id);
      set({ user, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  updateProfile: async (patch) => {
    const current = get().user;
    if (!current) {
      return;
    }
    const updated = await updateUserProfile(current.id, patch);
    set({ user: updated });
  },

  loadSampleData: async () => {
    const current = get().user;
    if (!current) {
      return;
    }
    const { subjects, assignments } = await seedSampleDataForUser(current.id);
    useSubjectStore.setState({ subjects, isLoaded: true });
    useAssignmentStore.getState().setAssignments(assignments);
  },

  logout: async () => {
    await logoutUser();
    useSubjectStore.getState().reset();
    useAssignmentStore.getState().reset();
    set({ user: null });
  },
}));
