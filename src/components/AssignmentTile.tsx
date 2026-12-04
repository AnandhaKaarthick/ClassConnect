import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { colors, elevation, radius, spacing, touchTarget, typography } from '../theme';
import type { Assignment, AssignmentStatus, Subject } from '../types';
import { formatDeadline, getAssignmentStatus } from '../utils/dates';
import { StatusChip } from './StatusChip';

interface AssignmentTileProps {
  assignment: Assignment;
  subject?: Subject;
  now?: Date;
  showDescription?: boolean;
  onToggleComplete: () => void;
  onPress?: () => void;
  onMenuPress?: () => void;
}

export function AssignmentTile({
  assignment,
  subject,
  now,
  showDescription = false,
  onToggleComplete,
  onPress,
  onMenuPress,
}: AssignmentTileProps) {
  const { palette } = useAppTheme();
  const status: AssignmentStatus = getAssignmentStatus(assignment, now);
  const bodyAction = onPress ?? onMenuPress;

  return (
    <View
      style={[
        styles.card,
        elevation.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <Pressable
        onPress={onToggleComplete}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: assignment.isCompleted }}
        accessibilityLabel={`Mark ${assignment.title} ${assignment.isCompleted ? 'pending' : 'completed'}`}
        style={styles.checkboxHit}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: assignment.isCompleted
                ? palette.primary
                : palette.border,
              backgroundColor: assignment.isCompleted
                ? palette.primary
                : palette.surface,
            },
          ]}
        >
          {assignment.isCompleted ? (
            <Feather name="check" size={14} color={colors.white} />
          ) : null}
        </View>
      </Pressable>

      <View style={styles.content}>
        {/* Top row: Subject dot + name on left, StatusChip on right */}
        <View style={styles.topRow}>
          {subject ? (
            <View style={styles.subjectMeta}>
              <View style={[styles.dot, { backgroundColor: subject.color }]} />
              <Text
                style={[typography.caption, { color: palette.textSecondary }]}
                numberOfLines={1}
              >
                {subject.name}
              </Text>
            </View>
          ) : (
            <View />
          )}
          <StatusChip status={status} />
        </View>

        {/* Title row + optional more_vert */}
        <View style={styles.titleRow}>
          <Pressable
            onPress={bodyAction}
            disabled={!bodyAction}
            accessibilityRole={bodyAction ? 'button' : undefined}
            accessibilityLabel={`${assignment.title}, ${status}`}
            style={({ pressed }) => [
              styles.titlePress,
              pressed && bodyAction ? { opacity: 0.75 } : undefined,
            ]}
          >
            <Text
              style={[
                typography.bodyLgSemiBold,
                {
                  color: assignment.isCompleted
                    ? palette.textSecondary
                    : palette.textPrimary,
                  textDecorationLine: assignment.isCompleted
                    ? 'line-through'
                    : 'none',
                },
              ]}
              numberOfLines={2}
            >
              {assignment.title}
            </Text>
          </Pressable>

          {onMenuPress ? (
            <Pressable
              onPress={onMenuPress}
              accessibilityRole="button"
              accessibilityLabel={`${assignment.title} options`}
              hitSlop={4}
              style={styles.menuBtn}
            >
              <Feather
                name="more-horizontal"
                size={20}
                color={palette.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        {/* Description + Deadline */}
        <Pressable
          onPress={bodyAction}
          disabled={!bodyAction}
          style={({ pressed }) => [
            styles.detailsPress,
            pressed && bodyAction ? { opacity: 0.75 } : undefined,
          ]}
        >
          {showDescription && assignment.description ? (
            <Text
              style={[typography.bodyMd, { color: palette.textSecondary }]}
              numberOfLines={1}
            >
              {assignment.description}
            </Text>
          ) : null}

          <View style={styles.deadlineRow}>
            <Feather
              name="calendar"
              size={13}
              color={palette.textSecondary}
            />
            <Text style={[typography.caption, { color: palette.textSecondary }]}>
              {formatDeadline(assignment.deadline)}
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  checkboxHit: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    marginLeft: -spacing.sm,
    marginTop: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  subjectMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  titlePress: {
    flex: 1,
  },
  detailsPress: {
    gap: spacing.xs,
  },
  menuBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    marginVertical: -spacing.sm,
    marginRight: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.chip,
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: 2,
  },
});
