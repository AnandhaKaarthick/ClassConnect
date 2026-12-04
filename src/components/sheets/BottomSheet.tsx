import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useResponsive } from '../../hooks/useResponsive';
import { useAppTheme } from '../../stores/useThemeStore';
import { elevation, radius, spacing, touchTarget, typography } from '../../theme';
import { Button } from '../Button';

interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSave?: () => void;
  saveLabel?: string;
  saveDisabled?: boolean;
  hideFooter?: boolean;
  children: React.ReactNode;
}

export function BottomSheet({
  visible,
  title,
  onClose,
  onSave,
  saveLabel = 'Save',
  saveDisabled = false,
  hideFooter = false,
  children,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { isCompact, isDesktop, sheetMaxWidth } = useResponsive();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isDesktop ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <View
          style={[
            styles.backdrop,
            isDesktop && styles.backdropDesktop,
            { backgroundColor: palette.backdrop },
          ]}
        >
          <Pressable
            style={isDesktop ? StyleSheet.absoluteFill : styles.dismissArea}
            onPress={onClose}
          />
          <View
            style={[
              styles.sheet,
              elevation.sheet,
              isDesktop && styles.sheetDesktop,
              {
                maxWidth: sheetMaxWidth,
                paddingHorizontal: isCompact ? spacing.lg : spacing.xl,
                backgroundColor: palette.surface,
                borderColor: palette.border,
                borderTopWidth: !isDesktop && palette.mode === 'dark' ? 1 : 0,
                borderWidth: isDesktop ? 1 : undefined,
                paddingBottom: isDesktop
                  ? spacing.xl
                  : Math.max(spacing.xl, insets.bottom + spacing.md),
              },
            ]}
          >
            {!isDesktop ? (
              <View style={[styles.handle, { backgroundColor: palette.border }]} />
            ) : null}
            <View style={styles.header}>
              <Text style={[typography.titleLg, { color: palette.heading }]}>
                {title}
              </Text>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={styles.closeBtn}
              >
                <Feather
                  name="x"
                  size={22}
                  color={palette.textSecondary}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.body}
            >
              {children}
            </ScrollView>

            {!hideFooter && onSave ? (
              <View
                style={[styles.footer, { borderTopColor: palette.divider }]}
              >
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={onClose}
                  style={styles.footerBtn}
                />
                <Button
                  title={saveLabel}
                  variant="primary"
                  onPress={onSave}
                  disabled={saveDisabled}
                  style={styles.footerBtn}
                />
              </View>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdropDesktop: {
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dismissArea: {
    flex: 1,
    width: '100%',
  },
  sheet: {
    width: '100%',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: spacing.md,
    maxHeight: '90%',
  },
  sheetDesktop: {
    borderRadius: radius.sheet,
    paddingTop: spacing.xl,
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.chip,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  closeBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  footerBtn: {
    flex: 1,
  },
});
