import { create } from 'zustand';

export interface SnackbarPayload {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface SnackbarState {
  current: SnackbarPayload | null;
  show: (payload: SnackbarPayload) => void;
  hide: () => void;
}

export const useSnackbarStore = create<SnackbarState>((set) => ({
  current: null,
  show: (payload) => set({ current: payload }),
  hide: () => set({ current: null }),
}));

export function useSnackbar() {
  const show = useSnackbarStore((s) => s.show);
  const hide = useSnackbarStore((s) => s.hide);
  return { showSnackbar: show, hideSnackbar: hide };
}
