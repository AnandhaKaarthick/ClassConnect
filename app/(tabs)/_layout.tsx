import React, { useEffect } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { AppLogo } from '../../src/components/AppLogo';
import { Snackbar } from '../../src/components/Snackbar';
import { useResponsive } from '../../src/hooks/useResponsive';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useAppTheme } from '../../src/stores/useThemeStore';
import { radius, spacing, touchTarget, typography } from '../../src/theme';

interface TabConfig {
  name: string;
  href: '/(tabs)' | '/(tabs)/subjects' | '/(tabs)/assignments' | '/(tabs)/profile';
  label: string;
  icon: keyof typeof Feather.glyphMap;
}

const TAB_ITEMS: TabConfig[] = [
  { name: 'index', href: '/(tabs)', label: 'Dashboard', icon: 'layout' },
  { name: 'subjects', href: '/(tabs)/subjects', label: 'Subjects', icon: 'book-open' },
  { name: 'assignments', href: '/(tabs)/assignments', label: 'Assignments', icon: 'check-square' },
  { name: 'profile', href: '/(tabs)/profile', label: 'Profile', icon: 'user' },
];

function isRouteActive(pathname: string, name: string): boolean {
  if (name === 'index') {
    return pathname === '/' || pathname === '/index' || pathname === '/(tabs)';
  }
  return pathname.endsWith(`/${name}`);
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { isDark, palette, toggleTheme } = useAppTheme();
  const { isCompact, isDesktop, sidebarWidth, contentMaxWidth } = useResponsive();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        const isDashboard =
          pathname === '/' || pathname === '/index' || pathname === '/(tabs)';
        if (!isDashboard) {
          router.replace('/(tabs)');
          return true;
        }
        return false;
      }
    );
    return () => subscription.remove();
  }, [pathname, router]);

  return (
    <View
      style={[
        styles.root,
        isDesktop && styles.desktopRoot,
        { backgroundColor: palette.background },
      ]}
    >
      {isDesktop ? (
        <View
          style={[
            styles.sidebar,
            {
              width: sidebarWidth,
              backgroundColor: palette.surface,
              borderRightColor: palette.border,
              paddingTop: Math.max(spacing.xl, insets.top + spacing.md),
              paddingBottom: Math.max(spacing.lg, insets.bottom + spacing.md),
            },
          ]}
        >
          <View style={styles.sidebarBrand}>
            <AppLogo
              size={36}
              variant={isDark ? 'onNavy' : 'default'}
              showWordmark
              wordmarkSize="titleMd"
            />
            <Text style={[typography.caption, { color: palette.textSecondary }]}>
              Student Workspace
            </Text>
          </View>

          <View style={styles.sidebarNav}>
            {TAB_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.name);
              const color = active ? palette.onPrimaryContainer : palette.textSecondary;

              return (
                <Pressable
                  key={item.name}
                  onPress={() => router.navigate(item.href)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={item.label}
                  style={({ pressed }) => [
                    styles.sidebarItem,
                    active && { backgroundColor: palette.primaryContainer },
                    !active && pressed && { backgroundColor: palette.surfaceVariant },
                  ]}
                >
                  <Feather name={item.icon} size={19} color={color} />
                  <Text
                    style={[
                      typography.label,
                      { color: active ? palette.onPrimaryContainer : palette.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.sidebarFooter, { borderTopColor: palette.divider }]}>
            {user ? (
              <Pressable
                onPress={() => router.navigate('/(tabs)/profile')}
                accessibilityRole="button"
                accessibilityLabel="Open profile"
                style={({ pressed }) => [
                  styles.sidebarUser,
                  pressed && { backgroundColor: palette.surfaceVariant },
                ]}
              >
                <View
                  style={[
                    styles.sidebarAvatar,
                    { backgroundColor: palette.primaryContainer },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      { color: palette.onPrimaryContainer },
                    ]}
                  >
                    {user.name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? '')
                      .join('') || 'CC'}
                  </Text>
                </View>
                <View style={styles.sidebarUserText}>
                  <Text
                    style={[typography.label, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {user.name}
                  </Text>
                  <Text
                    style={[typography.caption, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    {user.course || user.email}
                  </Text>
                </View>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                toggleTheme().catch(() => {});
              }}
              accessibilityRole="button"
              accessibilityLabel={
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
              }
              style={({ pressed }) => [
                styles.sidebarThemeBtn,
                {
                  backgroundColor: palette.surfaceVariant,
                  borderColor: palette.border,
                },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Feather
                name={isDark ? 'sun' : 'moon'}
                size={17}
                color={palette.link}
              />
              <Text style={[typography.label, { color: palette.textPrimary }]}>
                {isDark ? 'Light Theme' : 'Dark Theme'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={styles.contentPane}>
        <Tabs
          screenOptions={{
            headerShown: false,
          }}
          tabBar={
            isDesktop
              ? () => null
              : ({ state, emitter, navigateToTab }) => (
                  <View
                    style={[
                      styles.tabBar,
                      {
                        backgroundColor: palette.surface,
                        borderTopColor: palette.border,
                        paddingBottom: Math.max(spacing.xs, insets.bottom),
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.tabInner,
                        { maxWidth: Math.min(contentMaxWidth, 720) },
                      ]}
                    >
                      {TAB_ITEMS.map((item, idx) => {
                        const route = state.routes[idx];
                        const isFocused = state.index === idx;
                        const activeText = palette.onPrimaryContainer;
                        const inactiveText = palette.textSecondary;

                        return (
                          <Pressable
                            key={item.name}
                            onPress={() => {
                              if (!route) return;
                              const event = emitter.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                              });
                              if (!isFocused && !event.defaultPrevented) {
                                navigateToTab(route.key);
                              }
                            }}
                            accessibilityRole="tab"
                            accessibilityState={{ selected: isFocused }}
                            accessibilityLabel={item.label}
                            style={styles.tabItem}
                          >
                            <View
                              style={[
                                styles.iconPill,
                                {
                                  paddingHorizontal: isCompact
                                    ? spacing.sm
                                    : spacing.lg,
                                },
                                isFocused && {
                                  backgroundColor: palette.primaryContainer,
                                },
                              ]}
                            >
                              <Feather
                                name={item.icon}
                                size={20}
                                color={isFocused ? activeText : inactiveText}
                              />
                            </View>
                            <Text
                              style={[
                                typography.caption,
                                { color: isFocused ? activeText : inactiveText },
                              ]}
                              numberOfLines={1}
                            >
                              {item.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )
          }
        >
          <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
          <Tabs.Screen name="subjects" options={{ title: 'Subjects' }} />
          <Tabs.Screen name="assignments" options={{ title: 'Assignments' }} />
          <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        </Tabs>

        <Snackbar bottomOffset={isDesktop ? 24 : 76} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  desktopRoot: {
    flexDirection: 'row',
  },
  contentPane: {
    flex: 1,
  },
  sidebar: {
    borderRightWidth: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  sidebarBrand: {
    paddingHorizontal: spacing.xs,
    gap: spacing.xs,
  },
  sidebarNav: {
    flex: 1,
    gap: spacing.xs,
  },
  sidebarItem: {
    minHeight: touchTarget.minSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.button,
  },
  sidebarFooter: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  sidebarUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
    borderRadius: radius.button,
  },
  sidebarAvatar: {
    width: 36,
    height: 36,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarUserText: {
    flex: 1,
    gap: 1,
  },
  sidebarThemeBtn: {
    minHeight: touchTarget.minSize - 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.button,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  tabBar: {
    borderTopWidth: 1,
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
  },
  tabInner: {
    width: '100%',
    flexDirection: 'row',
  },
  tabItem: {
    flex: 1,
    minHeight: touchTarget.minSize + 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    gap: 2,
  },
  iconPill: {
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
