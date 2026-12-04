import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { AppLogo } from '../src/components/AppLogo';
import { Button } from '../src/components/Button';
import { Snackbar } from '../src/components/Snackbar';
import { TextField } from '../src/components/TextField';
import { useResponsive } from '../src/hooks/useResponsive';
import { useSnackbar } from '../src/hooks/useSnackbar';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useAppTheme } from '../src/stores/useThemeStore';
import {
  colors,
  elevation,
  radius,
  spacing,
  touchTarget,
  typography,
} from '../src/theme';
import {
  validateEmail,
  validateName,
  validatePassword,
} from '../src/utils/validators';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { isDark, palette, toggleTheme } = useAppTheme();
  const { isCompact, isShort, isDesktop, horizontalPadding } = useResponsive();

  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.signup);
  const isLoading = useAuthStore((s) => s.isLoading);
  const { showSnackbar } = useSnackbar();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleToggleMode = () => {
    setIsSignUp((prev) => !prev);
    setNameError(null);
    setEmailError(null);
    setPasswordError(null);
    setAuthError(null);
  };

  const handleFillDemo = () => {
    if (isSignUp) {
      setIsSignUp(false);
    }
    setEmail('student@classconnect.app');
    setPassword('Class@123');
    setNameError(null);
    setEmailError(null);
    setPasswordError(null);
    setAuthError(null);
    showSnackbar({ message: 'Demo credentials filled' });
  };

  const handleSubmit = async () => {
    const nErr = isSignUp ? validateName(name) : null;
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);

    setNameError(nErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    setAuthError(null);

    if (nErr || eErr || pErr) {
      return;
    }

    try {
      if (isSignUp) {
        await signup({ name, email, password });
        showSnackbar({ message: 'Account created' });
      } else {
        await login(email, password);
      }
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to sign in';
      setAuthError(msg);
    }
  };

  const authCard = (
    <View
      style={[
        styles.card,
        elevation.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          padding: isCompact ? spacing.lg : spacing.xl,
        },
      ]}
    >
      <View style={styles.cardHeaderRow}>
        <View style={styles.cardHeaderText}>
          <Text style={[typography.titleLg, { color: palette.heading }]}>
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </Text>
          <Text style={[typography.bodyMd, { color: palette.textSecondary }]}>
            {isSignUp
              ? 'Set up your offline student profile'
              : 'Sign in to view your classes & deadlines'}
          </Text>
        </View>
        <View
          style={[
            styles.offlineBadge,
            { backgroundColor: palette.primaryContainer },
          ]}
        >
          <Text
            style={[typography.caption, { color: palette.onPrimaryContainer }]}
          >
            Offline Ready
          </Text>
        </View>
      </View>

      {authError ? (
        <View
          style={[styles.authBanner, { backgroundColor: palette.overdueBg }]}
          accessibilityRole="alert"
        >
          <Feather
            name="alert-circle"
            size={18}
            color={palette.overdue}
          />
          <Text
            style={[
              typography.bodyMd,
              styles.authBannerText,
              { color: palette.overdue },
            ]}
          >
            {authError}
          </Text>
        </View>
      ) : null}

      {isSignUp ? (
        <TextField
          label="Full name"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError(null);
            if (authError) setAuthError(null);
          }}
          placeholder="Enter your full name"
          leftIcon="user"
          autoCapitalize="words"
          error={nameError}
          editable={!isLoading}
        />
      ) : null}

      <TextField
        label="Student Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (emailError) setEmailError(null);
          if (authError) setAuthError(null);
        }}
        placeholder="student@classconnect.app"
        leftIcon="mail"
        keyboardType="email-address"
        autoCapitalize="none"
        error={emailError}
        editable={!isLoading}
      />

      <TextField
        label="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (passwordError) setPasswordError(null);
          if (authError) setAuthError(null);
        }}
        placeholder="Enter your password"
        leftIcon="lock"
        secureTextEntry
        showPasswordToggle
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        error={passwordError}
        editable={!isLoading}
      />

      <Button
        title={isSignUp ? 'Create Account' : 'Log In'}
        rightIcon="arrow-right"
        onPress={handleSubmit}
        loading={isLoading}
        fullWidth
      />

      <View
        style={[styles.modeToggleWrap, { borderTopColor: palette.divider }]}
      >
        <Button
          title={
            isSignUp
              ? 'Already have an account? Log in'
              : 'New here? Create account'
          }
          variant="text"
          onPress={handleToggleMode}
          disabled={isLoading}
        />
      </View>
    </View>
  );

  const demoFooter = (
    <View style={styles.footer}>
      <Pressable
        onPress={handleFillDemo}
        accessibilityRole="button"
        accessibilityLabel="Fill demo credentials"
        style={({ pressed }) => [
          styles.demoPill,
          elevation.card,
          {
            backgroundColor: pressed ? palette.primaryContainer : palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <Feather name="zap" size={16} color={palette.link} />
        <Text style={[typography.caption, { color: palette.textSecondary }]}>
          Demo: student@classconnect.app / Class@123
        </Text>
      </Pressable>
    </View>
  );

  const desktopHighlights: {
    icon: keyof typeof Feather.glyphMap;
    title: string;
    desc: string;
  }[] = [
    {
      icon: 'calendar',
      title: 'Weekly Class Timetable',
      desc: 'Keep lectures, lab slots, and room numbers organized by day.',
    },
    {
      icon: 'check-square',
      title: 'Smart Deadline Tracking',
      desc: 'Automatic Overdue, Due Soon, and Completed priority badges.',
    },
    {
      icon: 'shield',
      title: '100% Local & Private',
      desc: 'Runs completely offline on your device with instant access.',
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
            { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) },
          ]}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {isDesktop ? (
            <View style={styles.desktopContainer}>
              <View
                style={[
                  styles.desktopHeroPanel,
                  elevation.card,
                  {
                    backgroundColor: palette.hero,
                    borderColor: palette.border,
                    borderWidth: isDark ? 1 : 0,
                  },
                ]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.orbTopRight,
                    { backgroundColor: palette.orbPrimary },
                  ]}
                />
                <View
                  pointerEvents="none"
                  style={[
                    styles.orbBottomLeft,
                    { backgroundColor: palette.orbSecondary },
                  ]}
                />
                <View style={styles.desktopBrandTop}>
                  <AppLogo size={68} variant="onNavy" />
                  <Text style={[typography.display, styles.wordmark]}>
                    CLASSCONNECT
                  </Text>
                  <Text style={[typography.bodyLg, styles.tagline]}>
                    Organize. Track. Succeed.
                  </Text>
                </View>

                <View style={styles.desktopFeatures}>
                  {desktopHighlights.map((item) => (
                    <View
                      key={item.title}
                      style={[
                        styles.desktopFeatureRow,
                        {
                          backgroundColor: palette.glassSurface,
                          borderColor: palette.glassBorder,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.desktopFeatureIcon,
                          { backgroundColor: colors.onNavySurface },
                        ]}
                      >
                        <Feather
                          name={item.icon}
                          size={19}
                          color={colors.white}
                        />
                      </View>
                      <View style={styles.desktopFeatureText}>
                        <Text
                          style={[typography.label, { color: colors.white }]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[typography.caption, { color: colors.navy100 }]}
                        >
                          {item.desc}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.desktopFormCol}>
                <View style={styles.desktopThemeRow}>
                  <Pressable
                    onPress={() => {
                      toggleTheme().catch(() => {});
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isDark ? 'Switch to light theme' : 'Switch to dark theme'
                    }
                    style={[
                      styles.desktopThemePill,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Feather
                      name={isDark ? 'sun' : 'moon'}
                      size={17}
                      color={palette.link}
                    />
                    <Text
                      style={[
                        typography.caption,
                        { color: palette.textSecondary },
                      ]}
                    >
                      {isDark ? 'Light Theme' : 'Dark Theme'}
                    </Text>
                  </Pressable>
                </View>
                {authCard}
                {demoFooter}
              </View>
            </View>
          ) : (
            <>
              {/* Layered Navy Hero */}
              <View
                style={[
                  styles.hero,
                  {
                    backgroundColor: palette.hero,
                    paddingTop: insets.top + (isShort ? spacing.md : spacing.xl),
                    paddingBottom: isShort
                      ? spacing.xl + spacing.md
                      : spacing.xxl + spacing.md,
                  },
                ]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.orbTopRight,
                    { backgroundColor: palette.orbPrimary },
                  ]}
                />
                <View
                  pointerEvents="none"
                  style={[
                    styles.orbBottomLeft,
                    { backgroundColor: palette.orbSecondary },
                  ]}
                />

                <Pressable
                  onPress={() => {
                    toggleTheme().catch(() => {});
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isDark ? 'Switch to light theme' : 'Switch to dark theme'
                  }
                  style={[
                    styles.themeBtn,
                    { top: insets.top + spacing.sm, right: horizontalPadding },
                  ]}
                >
                  <Feather
                    name={isDark ? 'sun' : 'moon'}
                    size={20}
                    color={colors.white}
                  />
                </Pressable>

                <AppLogo size={isShort ? 64 : 76} variant="onNavy" />
                <Text style={[typography.display, styles.wordmark]}>
                  CLASSCONNECT
                </Text>
                <Text style={[typography.bodyMd, styles.tagline]}>
                  Organize. Track. Succeed.
                </Text>
              </View>

              {/* Overlapping Form Card */}
              <View
                style={[styles.cardOuter, { paddingHorizontal: horizontalPadding }]}
              >
                {authCard}
              </View>

              {demoFooter}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar bottomOffset={16} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  scrollContentDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  desktopContainer: {
    width: '100%',
    maxWidth: 1020,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.xxl,
  },
  desktopHeroPanel: {
    flex: 1.05,
    overflow: 'hidden',
    borderRadius: radius.heroBottom,
    padding: spacing.xxl,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  desktopBrandTop: {
    gap: spacing.xs,
  },
  desktopFeatures: {
    gap: spacing.md,
  },
  desktopFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  desktopFeatureIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desktopFeatureText: {
    flex: 1,
    gap: 2,
  },
  desktopFormCol: {
    flex: 0.95,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  desktopThemeRow: {
    width: '100%',
    maxWidth: 460,
    alignItems: 'flex-end',
  },
  desktopThemePill: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hero: {
    overflow: 'hidden',
    borderBottomLeftRadius: radius.heroBottom,
    borderBottomRightRadius: radius.heroBottom,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  orbTopRight: {
    position: 'absolute',
    top: -48,
    right: -48,
    width: 192,
    height: 192,
    borderRadius: 999,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -64,
    left: -48,
    width: 176,
    height: 176,
    borderRadius: 999,
  },
  themeBtn: {
    position: 'absolute',
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  wordmark: {
    color: colors.white,
    letterSpacing: 1.2,
    marginTop: spacing.xs,
  },
  tagline: {
    color: colors.navy100,
  },
  cardOuter: {
    marginTop: -spacing.xl,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 460,
    borderRadius: radius.sheet,
    borderWidth: 1,
    gap: spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardHeaderText: {
    flex: 1,
    gap: spacing.xs,
  },
  offlineBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
  },
  authBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  authBannerText: {
    flex: 1,
  },
  modeToggleWrap: {
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  demoPill: {
    minHeight: touchTarget.minSize,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
