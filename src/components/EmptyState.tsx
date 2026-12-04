import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { radius, spacing, typography } from '../theme';
import { Button } from './Button';

interface EmptyStateProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  hint,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  const { palette } = useAppTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.illustration,
          { backgroundColor: palette.primaryContainer },
        ]}
      >
        <Feather name={icon} size={40} color={palette.link} />
      </View>
      <Text style={[typography.titleMd, styles.title, { color: palette.heading }]}>
        {title}
      </Text>
      <Text
        style={[typography.bodyMd, styles.hint, { color: palette.textSecondary }]}
      >
        {hint}
      </Text>
      {(actionLabel && onAction) || (secondaryActionLabel && onSecondaryAction) ? (
        <View style={styles.action}>
          {actionLabel && onAction ? (
            <Button title={actionLabel} onPress={onAction} />
          ) : null}
          {secondaryActionLabel && onSecondaryAction ? (
            <Button
              title={secondaryActionLabel}
              variant="secondary"
              onPress={onSecondaryAction}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  illustration: {
    width: 96,
    height: 96,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
