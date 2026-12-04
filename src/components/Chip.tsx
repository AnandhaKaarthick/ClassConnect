import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { radius, spacing, typography } from '../theme';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  dotColor?: string;
  icon?: keyof typeof Feather.glyphMap;
}

export function Chip({
  label,
  selected = false,
  onPress,
  dotColor,
  icon,
}: ChipProps) {
  const { palette } = useAppTheme();

  const textColor = selected ? palette.onPrimary : palette.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={onPress ? { selected } : undefined}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected
            ? palette.primary
            : pressed
              ? palette.primaryContainer
              : palette.surfaceVariant,
          borderWidth: palette.mode === 'dark' && !selected ? 1 : 0,
          borderColor: palette.border,
        },
      ]}
    >
      {dotColor ? (
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
      ) : null}
      {icon ? <Feather name={icon} size={15} color={textColor} /> : null}
      <Text numberOfLines={1} style={[typography.label, { color: textColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.chip,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.chip,
  },
});
