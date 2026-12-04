import { useEffect, useRef } from 'react';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import {
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '../stores/useAuthStore';
import { useThemeStore } from '../stores/useThemeStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * Loads Poppins (headings) + Inter (body) fonts, theme preference,
 * demo data, and session/user data before hiding the splash screen.
 */
export function useAppReady(): boolean {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const isAuthInitialized = useAuthStore((s) => s.isInitialized);
  const loadTheme = useThemeStore((s) => s.loadTheme);
  const isThemeLoaded = useThemeStore((s) => s.isLoaded);
  const bootStartedRef = useRef(false);

  useEffect(() => {
    if (!bootStartedRef.current) {
      bootStartedRef.current = true;
      Promise.all([loadTheme(), bootstrap()]).catch(() => {});
    }
  }, [bootstrap, loadTheme]);

  const isReady =
    (fontsLoaded || Boolean(fontError)) && isAuthInitialized && isThemeLoaded;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  return isReady;
}
