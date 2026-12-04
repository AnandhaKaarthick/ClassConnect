import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useResponsive } from '../hooks/useResponsive';
import { useAppTheme } from '../stores/useThemeStore';
import { elevation, radius, spacing, typography } from '../theme';

interface SummaryTileProps {
  label: string;
  value: number;
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
  valueColor?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SummaryTile({
  label,
  value,
  icon,
  iconColor,
  valueColor,
  onPress,
  style,
}: SummaryTileProps) {
  const { palette } = useAppTheme();
  const { isCompact } = useResponsive();
  const resolvedValueColor = valueColor ?? palette.heading;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [
        styles.card,
        elevation.card,
        {
          padding: isCompact ? spacing.md : spacing.lg,
          backgroundColor: pressed ? palette.surfacePressed : palette.surface,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      <View style={styles.header}>
        <Text
          style={[typography.caption, { color: palette.textSecondary, flex: 1 }]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <Feather name={icon} size={19} color={iconColor} />
      </View>
      <Text style={[typography.display, { color: resolvedValueColor }]}>
        {value}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 88,
    borderRadius: radius.card,
    borderWidth: 1,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
});
