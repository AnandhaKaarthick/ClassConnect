import { create } from 'zustand';
import { STORAGE_KEYS } from '../storage/keys';
import { getString, setString } from '../storage/storage';
import {
  darkPalette,
  lightPalette,
  type ThemeMode,
  type ThemePalette,
} from '../theme';

interface ThemeState {
  mode: ThemeMode;
  isLoaded: boolean;
  loadTheme: () => Promise<void>;
  setTheme: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  isLoaded: false,

  loadTheme: async () => {
    const saved = await getString(STORAGE_KEYS.theme);
    const mode: ThemeMode = saved === 'dark' ? 'dark' : 'light';
    set({ mode, isLoaded: true });
  },

  setTheme: async (mode) => {
    set({ mode });
    await setString(STORAGE_KEYS.theme, mode);
  },

  toggleTheme: async () => {
    const next: ThemeMode = get().mode === 'light' ? 'dark' : 'light';
    set({ mode: next });
    await setString(STORAGE_KEYS.theme, next);
  },
}));

export function useAppTheme(): {
  mode: ThemeMode;
  isDark: boolean;
  palette: ThemePalette;
  setTheme: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
} {
  const mode = useThemeStore((s) => s.mode);
  const setTheme = useThemeStore((s) => s.setTheme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const isDark = mode === 'dark';
  const palette = isDark ? darkPalette : lightPalette;

  return { mode, isDark, palette, setTheme, toggleTheme };
}
