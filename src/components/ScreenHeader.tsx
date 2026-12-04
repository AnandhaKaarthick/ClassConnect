import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useResponsive } from '../hooks/useResponsive';
import { useAppTheme } from '../stores/useThemeStore';
import { colors, elevation, radius, spacing, touchTarget, typography } from '../theme';
import { AppLogo } from './AppLogo';

interface ScreenHeaderProps {
  title?: string;
  subtitle?: string;
  badgeLabel?: string;
  showLogo?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  badgeLabel,
  showLogo = false,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { isDark, palette, toggleTheme } = useAppTheme();
  const { isDesktop, horizontalPadding, contentMaxWidth } = useResponsive();
  const hasSubtitle = Boolean(subtitle);

  return (
    <View
      style={[
        styles.header,
        elevation.appBar,
        {
          backgroundColor: palette.appBar,
          paddingTop: isDesktop ? spacing.md : insets.top,
          minHeight:
            (hasSubtitle ? 68 : 56) + (isDesktop ? spacing.md : insets.top),
          borderBottomWidth: isDark ? 1 : 0,
          borderBottomColor: palette.border,
        },
      ]}
    >
      <View
        style={[
          styles.inner,
          {
            maxWidth: contentMaxWidth,
            paddingHorizontal: horizontalPadding,
            paddingVertical: hasSubtitle ? spacing.md : 0,
          },
        ]}
      >
        {showLogo ? (
          <AppLogo size={32} variant="onNavy" showWordmark wordmarkSize="titleMd" />
        ) : (
          <View style={styles.titleBlock}>
            <Text
              style={[typography.display, { color: colors.white }]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={[typography.caption, { color: colors.navy100 }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        )}

        <View style={styles.rightActions}>
          {badgeLabel ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: palette.glassSurface,
                  borderColor: palette.glassBorder,
                },
              ]}
            >
              <Text style={[typography.caption, { color: colors.white }]}>
                {badgeLabel}
              </Text>
            </View>
          ) : null}

          {!isDesktop ? (
            <Pressable
              onPress={() => {
                toggleTheme().catch(() => {});
              }}
              accessibilityRole="button"
              accessibilityLabel={
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
              }
              style={({ pressed }) => [
                styles.themeBtn,
                pressed && { backgroundColor: colors.onNavySurface },
              ]}
            >
              <Feather
                name={isDark ? 'sun' : 'moon'}
                size={20}
                color={colors.white}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    justifyContent: 'flex-end',
  },
  inner: {
    minHeight: 56,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  themeBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
  },
});
