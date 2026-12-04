import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { elevation, radius, spacing, touchTarget, typography } from '../theme';

interface ActionMenuModalProps {
  visible: boolean;
  title: string;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function ActionMenuModal({
  visible,
  title,
  onEdit,
  onDelete,
  onClose,
}: ActionMenuModalProps) {
  const { palette } = useAppTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: palette.backdrop }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.card,
            elevation.sheet,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              borderWidth: palette.mode === 'dark' ? 1 : 0,
            },
          ]}
        >
          <Text
            style={[
              typography.titleMd,
              styles.title,
              {
                color: palette.heading,
                borderBottomColor: palette.divider,
              },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>

          <Pressable
            onPress={() => {
              onClose();
              onEdit();
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.row,
              pressed && { backgroundColor: palette.surfacePressed },
            ]}
          >
            <Feather name="edit-2" size={18} color={palette.link} />
            <Text style={[typography.bodyLg, { color: palette.textPrimary }]}>
              Edit
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              onClose();
              onDelete();
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.row,
              pressed && { backgroundColor: palette.overdueBg },
            ]}
          >
            <Feather name="trash-2" size={18} color={palette.overdue} />
            <Text style={[typography.bodyLg, { color: palette.overdue }]}>
              Delete
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    borderRadius: radius.card,
    paddingVertical: spacing.md,
  },
  title: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  row: {
    minHeight: touchTarget.minSize,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
