import React from 'react';
import { Text, TextInput } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppReady } from '../src/hooks/useAppReady';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useAppTheme } from '../src/stores/useThemeStore';

// Enforce 12-24 dp font sizes regardless of OS accessibility font scaling.
const TextWithDefaults = Text as typeof Text & {
  defaultProps?: { allowFontScaling?: boolean };
};
TextWithDefaults.defaultProps = {
  ...TextWithDefaults.defaultProps,
  allowFontScaling: false,
};

const InputWithDefaults = TextInput as typeof TextInput & {
  defaultProps?: { allowFontScaling?: boolean };
};
InputWithDefaults.defaultProps = {
  ...InputWithDefaults.defaultProps,
  allowFontScaling: false,
};

export default function RootLayout() {
  const isReady = useAppReady();
  const user = useAuthStore((s) => s.user);
  const { palette } = useAppTheme();
  const isLoggedIn = Boolean(user);

  if (!isReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={palette.statusBarStyle} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        <Stack.Protected guard={isLoggedIn}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={!isLoggedIn}>
          <Stack.Screen name="login" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
