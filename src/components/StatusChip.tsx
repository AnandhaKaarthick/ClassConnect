import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { radius, spacing, typography } from '../theme';
import type { AssignmentStatus } from '../types';

export function StatusChip({ status }: { status: AssignmentStatus }) {
  const { palette } = useAppTheme();

  const cfgMap: Record<
    AssignmentStatus,
    {
      label: string;
      color: string;
      bg: string;
      icon: keyof typeof Feather.glyphMap;
    }
  > = {
    pending: {
      label: 'Pending',
      color: palette.pending,
      bg: palette.pendingBg,
      icon: 'clock',
    },
    dueSoon: {
      label: 'Due Soon',
      color: palette.dueSoon,
      bg: palette.dueSoonBg,
      icon: 'alert-triangle',
    },
    overdue: {
      label: 'Overdue',
      color: palette.overdue,
      bg: palette.overdueBg,
      icon: 'alert-circle',
    },
    completed: {
      label: 'Completed',
      color: palette.completed,
      bg: palette.completedBg,
      icon: 'check-circle',
    },
  };

  const cfg = cfgMap[status];

  return (
    <View style={[styles.chip, { backgroundColor: cfg.bg }]}>
      <Feather name={cfg.icon} size={13} color={cfg.color} />
      <Text style={[typography.caption, { color: cfg.color }]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 24,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
});
