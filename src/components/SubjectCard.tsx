import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { elevation, radius, spacing, touchTarget, typography } from '../theme';
import type { Subject } from '../types';
import { formatScheduleSummary } from '../utils/dates';

interface SubjectCardProps {
  subject: Subject;
  pendingCount: number;
  totalCount: number;
  onPress: () => void;
  onMenuPress: () => void;
}

export function SubjectCard({
  subject,
  pendingCount,
  totalCount,
  onPress,
  onMenuPress,
}: SubjectCardProps) {
  const { palette } = useAppTheme();
  const scheduleText = formatScheduleSummary(subject.schedule);
  const completedRatio =
    totalCount > 0 ? Math.max(0.08, (totalCount - pendingCount) / totalCount) : 1;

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
      <View style={[styles.accentBar, { backgroundColor: subject.color }]} />
      <View style={styles.body}>
        <View style={styles.header}>
          <Pressable
            onPress={onPress}
            onLongPress={onMenuPress}
            accessibilityRole="button"
            accessibilityLabel={`${subject.name}, ${pendingCount} pending`}
            style={({ pressed }) => [
              styles.titlePress,
              pressed && { opacity: 0.75 },
            ]}
          >
            <View style={styles.titleRow}>
              {subject.code ? (
                <View
                  style={[
                    styles.codeBadge,
                    { backgroundColor: palette.primaryContainer },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      { color: palette.onPrimaryContainer },
                    ]}
                  >
                    {subject.code}
                  </Text>
                </View>
              ) : null}
              <Text
                style={[
                  typography.titleMd,
                  styles.nameText,
                  { color: palette.textPrimary },
                ]}
                numberOfLines={1}
              >
                {subject.name}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={onMenuPress}
            accessibilityRole="button"
            accessibilityLabel={`${subject.name} options`}
            hitSlop={4}
            style={styles.menuBtn}
          >
            <Feather
              name="more-horizontal"
              size={20}
              color={palette.textSecondary}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={onPress}
          onLongPress={onMenuPress}
          style={({ pressed }) => [
            styles.metaBlock,
            pressed && { opacity: 0.75 },
          ]}
        >
          <View style={styles.metaRow}>
            {subject.teacher ? (
              <View style={styles.metaItem}>
                <Feather name="user" size={15} color={palette.link} />
                <Text
                  style={[typography.bodyMd, { color: palette.textSecondary }]}
                  numberOfLines={1}
                >
                  {subject.teacher}
                </Text>
              </View>
            ) : null}
            <View style={styles.metaItem}>
              <Feather name="clock" size={15} color={palette.link} />
              <Text
                style={[typography.caption, { color: palette.textSecondary }]}
                numberOfLines={1}
              >
                {scheduleText}
              </Text>
            </View>
          </View>

          <View
            style={[styles.footer, { borderTopColor: palette.divider }]}
          >
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: palette.surfaceVariant },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(completedRatio * 100)}%`,
                    backgroundColor:
                      pendingCount === 0 ? palette.completed : subject.color,
                  },
                ]}
              />
            </View>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    pendingCount > 0
                      ? palette.primaryContainer
                      : palette.completedBg,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  {
                    color:
                      pendingCount > 0
                        ? palette.onPrimaryContainer
                        : palette.completed,
                  },
                ]}
              >
                {pendingCount > 0 ? `${pendingCount} pending` : 'All done'}
              </Text>
            </View>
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
    flexDirection: 'row',
    overflow: 'hidden',
  },
  accentBar: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titlePress: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  codeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: spacing.xs,
  },
  nameText: {
    flex: 1,
  },
  menuBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    marginVertical: -spacing.sm,
    marginRight: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaBlock: {
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    rowGap: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: radius.chip,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.chip,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
  },
});
