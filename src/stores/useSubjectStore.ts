import { create } from 'zustand';
import {
  createSubject,
  deleteSubjectCascade,
  loadSubjects,
  type SubjectInput,
  updateSubject,
} from '../services/subjectService';
import type { Subject } from '../types';
import { useAssignmentStore } from './useAssignmentStore';

interface SubjectState {
  subjects: Subject[];
  isLoaded: boolean;
  loadForUser: (userId: string) => Promise<void>;
  addSubject: (userId: string, input: SubjectInput) => Promise<void>;
  editSubject: (userId: string, id: string, input: SubjectInput) => Promise<void>;
  deleteSubject: (userId: string, id: string) => Promise<void>;
  reset: () => void;
}

export const useSubjectStore = create<SubjectState>((set, get) => ({
  subjects: [],
  isLoaded: false,

  loadForUser: async (userId) => {
    const subjects = await loadSubjects(userId);
    set({ subjects, isLoaded: true });
  },

  addSubject: async (userId, input) => {
    const subjects = await createSubject(userId, get().subjects, input);
    set({ subjects });
  },

  editSubject: async (userId, id, input) => {
    const subjects = await updateSubject(userId, get().subjects, id, input);
    set({ subjects });
  },

  deleteSubject: async (userId, id) => {
    const currentAssignments = useAssignmentStore.getState().assignments;
    const { subjects, assignments } = await deleteSubjectCascade(
      userId,
      get().subjects,
      currentAssignments,
      id
    );
    set({ subjects });
    useAssignmentStore.getState().setAssignments(assignments);
  },

  reset: () => set({ subjects: [], isLoaded: false }),
}));
