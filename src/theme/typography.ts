/**
 * Typography scale strictly restricted to 12–24 dp per product constraints.
 * Headings use Poppins; body, labels, and captions use Inter.
 * Do not declare fontSize anywhere outside this file.
 */
export const typography = {
  display: { fontFamily: 'Poppins_700Bold', fontSize: 24, lineHeight: 32 },
  titleLg: { fontFamily: 'Poppins_600SemiBold', fontSize: 20, lineHeight: 28 },
  titleMd: { fontFamily: 'Poppins_600SemiBold', fontSize: 18, lineHeight: 24 },
  bodyLg: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  bodyLgSemiBold: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  bodyMd: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 16 },
} as const;

export type TypographyVariant = keyof typeof typography;
