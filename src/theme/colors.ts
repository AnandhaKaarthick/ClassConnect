export type ThemeMode = 'light' | 'dark';

export const colors = {
  navy900: '#0A1F44',
  navy700: '#1B3A6B',
  navy500: '#2F5597',
  navy100: '#DCE5F3',
  grey50: '#F5F7FA',
  grey100: '#EAEEF3',
  grey300: '#C9D1DB',
  grey600: '#5B6675',
  grey900: '#1C2430',
  white: '#FFFFFF',
  pending: '#B7791F',
  pendingBg: '#FDF3DC',
  dueSoon: '#C05621',
  dueSoonBg: '#FDE8DA',
  overdue: '#C53030',
  overdueBg: '#FDE2E2',
  completed: '#2F855A',
  completedBg: '#DDF3E6',
  backdrop: 'rgba(10, 31, 68, 0.45)',
  onNavyMuted: 'rgba(255, 255, 255, 0.8)',
  onNavySurface: 'rgba(255, 255, 255, 0.14)',
  onNavyBorder: 'rgba(255, 255, 255, 0.24)',
  orbLightPrimary: 'rgba(47, 85, 151, 0.35)',
  orbLightSecondary: 'rgba(27, 58, 107, 0.6)',
  darkBg: '#0B1120',
  darkSurface: '#111A2E',
  darkSurfaceVariant: '#1B2845',
  darkAppBar: '#08142C',
  darkOutline: '#2A3B5E',
  darkTextPrimary: '#F1F5F9',
  darkTextSecondary: '#94A3B8',
  darkPrimaryBtnHover: '#3B68B5',
  darkPrimaryContainer: '#1E3A6E',
  darkLink: '#7CB3FF',
  darkPending: '#FBBF24',
  darkPendingBg: '#33250B',
  darkDueSoon: '#FB923C',
  darkDueSoonBg: '#3B1E0D',
  darkOverdue: '#F87171',
  darkOverdueBg: '#3B1219',
  darkCompleted: '#34D399',
  darkCompletedBg: '#0D3326',
  darkBackdrop: 'rgba(5, 10, 22, 0.72)',
  orbDarkPrimary: 'rgba(47, 85, 151, 0.25)',
  orbDarkSecondary: 'rgba(30, 58, 110, 0.4)',
  darkGlassSurface: 'rgba(27, 40, 69, 0.55)',
  darkGlassBorder: 'rgba(124, 179, 255, 0.22)',
  subjectPalette: [
    '#2F5597',
    '#2C7A7B',
    '#6B46C1',
    '#B7791F',
    '#C05621',
    '#4A5568',
  ] as const,
} as const;

export interface ThemePalette {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfacePressed: string;
  surfaceVariant: string;
  appBar: string;
  hero: string;
  orbPrimary: string;
  orbSecondary: string;
  glassSurface: string;
  glassBorder: string;
  border: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  heading: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  link: string;
  pending: string;
  pendingBg: string;
  dueSoon: string;
  dueSoonBg: string;
  overdue: string;
  overdueBg: string;
  completed: string;
  completedBg: string;
  backdrop: string;
  shadow: string;
  statusBarStyle: 'light' | 'dark';
}

export const lightPalette: ThemePalette = {
  mode: 'light',
  background: colors.grey50,
  surface: colors.white,
  surfacePressed: colors.grey50,
  surfaceVariant: colors.grey100,
  appBar: colors.navy900,
  hero: colors.navy900,
  orbPrimary: colors.orbLightPrimary,
  orbSecondary: colors.orbLightSecondary,
  glassSurface: colors.onNavySurface,
  glassBorder: colors.onNavyBorder,
  border: colors.grey300,
  divider: colors.grey100,
  textPrimary: colors.grey900,
  textSecondary: colors.grey600,
  heading: colors.navy900,
  primary: colors.navy900,
  primaryPressed: colors.navy700,
  onPrimary: colors.white,
  primaryContainer: colors.navy100,
  onPrimaryContainer: colors.navy900,
  link: colors.navy500,
  pending: colors.pending,
  pendingBg: colors.pendingBg,
  dueSoon: colors.dueSoon,
  dueSoonBg: colors.dueSoonBg,
  overdue: colors.overdue,
  overdueBg: colors.overdueBg,
  completed: colors.completed,
  completedBg: colors.completedBg,
  backdrop: colors.backdrop,
  shadow: colors.navy900,
  statusBarStyle: 'light',
};

export const darkPalette: ThemePalette = {
  mode: 'dark',
  background: colors.darkBg,
  surface: colors.darkSurface,
  surfacePressed: colors.darkSurfaceVariant,
  surfaceVariant: colors.darkSurfaceVariant,
  appBar: colors.darkAppBar,
  hero: colors.darkAppBar,
  orbPrimary: colors.orbDarkPrimary,
  orbSecondary: colors.orbDarkSecondary,
  glassSurface: colors.darkGlassSurface,
  glassBorder: colors.darkGlassBorder,
  border: colors.darkOutline,
  divider: colors.darkOutline,
  textPrimary: colors.darkTextPrimary,
  textSecondary: colors.darkTextSecondary,
  heading: colors.darkTextPrimary,
  primary: colors.navy500,
  primaryPressed: colors.darkPrimaryBtnHover,
  onPrimary: colors.white,
  primaryContainer: colors.darkPrimaryContainer,
  onPrimaryContainer: colors.navy100,
  link: colors.darkLink,
  pending: colors.darkPending,
  pendingBg: colors.darkPendingBg,
  dueSoon: colors.darkDueSoon,
  dueSoonBg: colors.darkDueSoonBg,
  overdue: colors.darkOverdue,
  overdueBg: colors.darkOverdueBg,
  completed: colors.darkCompleted,
  completedBg: colors.darkCompletedBg,
  backdrop: colors.darkBackdrop,
  shadow: colors.darkBg,
  statusBarStyle: 'light',
};

export type SubjectAccentColor = (typeof colors.subjectPalette)[number];
