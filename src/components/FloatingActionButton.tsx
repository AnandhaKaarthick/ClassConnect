import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useResponsive } from '../hooks/useResponsive';
import { useAppTheme } from '../stores/useThemeStore';
import { elevation, radius, spacing } from '../theme';

interface FloatingActionButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
}

export function FloatingActionButton({
  onPress,
  accessibilityLabel,
}: FloatingActionButtonProps) {
  const { palette } = useAppTheme();
  const { isTablet, paneWidth, contentMaxWidth, horizontalPadding } = useResponsive();
  const rightOffset = isTablet
    ? Math.max(
        horizontalPadding,
        (paneWidth - Math.min(paneWidth, contentMaxWidth)) / 2 + horizontalPadding
      )
    : horizontalPadding;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.fab,
        elevation.sheet,
        {
          right: rightOffset,
          backgroundColor: pressed ? palette.primaryPressed : palette.primary,
        },
      ]}
    >
      <Feather name="plus" size={26} color={palette.onPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
