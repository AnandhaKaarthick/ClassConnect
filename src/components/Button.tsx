import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { colors, radius, spacing, touchTarget, typography } from '../theme';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'text'
  | 'destructive'
  | 'dangerOutline';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Feather.glyphMap;
  rightIcon?: keyof typeof Feather.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  rightIcon,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const { palette } = useAppTheme();
  const isDisabled = disabled || loading;

  const getContainerColors = (pressed: boolean) => {
    if (isDisabled) {
      return {
        bg: variant === 'text' ? 'transparent' : palette.surfaceVariant,
        borderColor:
          variant === 'secondary' || variant === 'dangerOutline'
            ? palette.border
            : 'transparent',
        textColor: palette.textSecondary,
      };
    }
    switch (variant) {
      case 'secondary':
        return {
          bg: pressed ? palette.primaryContainer : palette.surface,
          borderColor: palette.mode === 'dark' ? palette.border : palette.primary,
          textColor: palette.mode === 'dark' ? palette.link : palette.primary,
        };
      case 'text':
        return {
          bg: pressed ? palette.primaryContainer : 'transparent',
          borderColor: 'transparent',
          textColor: palette.link,
        };
      case 'destructive':
        return {
          bg: colors.overdue,
          borderColor: 'transparent',
          textColor: colors.white,
        };
      case 'dangerOutline':
        return {
          bg: pressed ? palette.overdueBg : palette.surface,
          borderColor: palette.overdue,
          textColor: palette.overdue,
        };
      case 'primary':
      default:
        return {
          bg: pressed ? palette.primaryPressed : palette.primary,
          borderColor: 'transparent',
          textColor: palette.onPrimary,
        };
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => {
        const btnColors = getContainerColors(pressed);
        return [
          styles.base,
          variant === 'text' ? styles.textPadding : styles.defaultPadding,
          {
            backgroundColor: btnColors.bg,
            borderColor: btnColors.borderColor,
            borderWidth:
              variant === 'secondary' || variant === 'dangerOutline' ? 1 : 0,
            opacity: pressed && variant === 'destructive' ? 0.85 : 1,
          },
          fullWidth && styles.fullWidth,
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const btnColors = getContainerColors(pressed);
        return (
          <View style={styles.content}>
            {loading ? (
              <ActivityIndicator size="small" color={btnColors.textColor} />
            ) : (
              <>
                {icon ? (
                  <Feather
                    name={icon}
                    size={18}
                    color={btnColors.textColor}
                  />
                ) : null}
                <Text style={[typography.label, { color: btnColors.textColor }]}>
                  {title}
                </Text>
                {rightIcon ? (
                  <Feather
                    name={rightIcon}
                    size={18}
                    color={btnColors.textColor}
                  />
                ) : null}
              </>
            )}
          </View>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget.minSize,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultPadding: {
    paddingHorizontal: spacing.xl,
  },
  textPadding: {
    paddingHorizontal: spacing.md,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
