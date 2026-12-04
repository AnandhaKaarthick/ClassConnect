import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../hooks/useResponsive';
import { useSnackbarStore } from '../hooks/useSnackbar';
import { useAppTheme } from '../stores/useThemeStore';
import { colors, elevation, radius, spacing, touchTarget, typography } from '../theme';

export function Snackbar({ bottomOffset = 76 }: { bottomOffset?: number }) {
  const current = useSnackbarStore((s) => s.current);
  const hide = useSnackbarStore((s) => s.hide);
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { contentMaxWidth, horizontalPadding } = useResponsive();

  useEffect(() => {
    if (!current) {
      return;
    }
    const timer = setTimeout(() => {
      hide();
    }, 4000);
    return () => clearTimeout(timer);
  }, [current, hide]);

  if (!current) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: bottomOffset + insets.bottom,
          paddingHorizontal: horizontalPadding,
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          elevation.sheet,
          {
            maxWidth: contentMaxWidth,
            backgroundColor: palette.mode === 'dark' ? palette.surfaceVariant : colors.navy900,
            borderColor: palette.border,
            borderWidth: palette.mode === 'dark' ? 1 : 0,
          },
        ]}
      >
        <Text
          style={[typography.bodyMd, styles.message]}
          numberOfLines={2}
        >
          {current.message}
        </Text>
        {current.actionLabel && current.onAction ? (
          <Pressable
            onPress={() => {
              const fn = current.onAction;
              hide();
              fn?.();
            }}
            accessibilityRole="button"
            style={styles.actionBtn}
          >
            <Text style={[typography.label, { color: colors.navy100 }]}>
              {current.actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 100,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: radius.button,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    minHeight: touchTarget.minSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  message: {
    flex: 1,
    color: colors.white,
    paddingVertical: spacing.md,
  },
  actionBtn: {
    minHeight: touchTarget.minSize,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
