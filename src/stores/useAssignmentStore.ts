import { create } from 'zustand';
import {
  type AssignmentInput,
  createAssignment,
  deleteAssignment,
  loadAssignments,
  restoreAssignment,
  toggleAssignmentComplete,
  updateAssignment,
} from '../services/assignmentService';
import type { Assignment } from '../types';

interface AssignmentState {
  assignments: Assignment[];
  isLoaded: boolean;
  loadForUser: (userId: string) => Promise<void>;
  setAssignments: (assignments: Assignment[]) => void;
  addAssignment: (userId: string, input: AssignmentInput) => Promise<Assignment>;
  editAssignment: (userId: string, id: string, input: AssignmentInput) => Promise<void>;
  toggleComplete: (userId: string, id: string) => Promise<Assignment | null>;
  deleteAssignment: (userId: string, id: string) => Promise<Assignment | null>;
  restoreAssignment: (userId: string, assignment: Assignment) => Promise<void>;
  reset: () => void;
}

export const useAssignmentStore = create<AssignmentState>((set, get) => ({
  assignments: [],
  isLoaded: false,

  loadForUser: async (userId) => {
    const assignments = await loadAssignments(userId);
    set({ assignments, isLoaded: true });
  },

  setAssignments: (assignments) => set({ assignments }),

  addAssignment: async (userId, input) => {
    const { assignments, created } = await createAssignment(
      userId,
      get().assignments,
      input
    );
    set({ assignments });
    return created;
  },

  editAssignment: async (userId, id, input) => {
    const assignments = await updateAssignment(userId, get().assignments, id, input);
    set({ assignments });
  },

  toggleComplete: async (userId, id) => {
    const { assignments, updated } = await toggleAssignmentComplete(
      userId,
      get().assignments,
      id
    );
    set({ assignments });
    return updated;
  },

  deleteAssignment: async (userId, id) => {
    const { assignments, deleted } = await deleteAssignment(
      userId,
      get().assignments,
      id
    );
    set({ assignments });
    return deleted;
  },

  restoreAssignment: async (userId, assignment) => {
    const assignments = await restoreAssignment(
      userId,
      get().assignments,
      assignment
    );
    set({ assignments });
  },

  reset: () => set({ assignments: [], isLoaded: false }),
}));
