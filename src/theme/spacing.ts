import { colors } from './colors';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  screenHorizontal: 16,
} as const;

export const radius = {
  button: 12,
  input: 12,
  card: 16,
  sheet: 24,
  heroBottom: 32,
  chip: 999,
} as const;

export const elevation = {
  appBar: {
    elevation: 0,
  },
  card: {
    elevation: 1,
    shadowColor: colors.navy900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sheet: {
    elevation: 8,
    shadowColor: colors.navy900,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
} as const;

export const touchTarget = {
  minSize: 48,
} as const;
