import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../stores/useThemeStore';
import { radius, spacing, touchTarget, typography } from '../theme';

interface TextFieldProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  leftIcon?: keyof typeof Feather.glyphMap;
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  editable?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  leftIcon,
  secureTextEntry = false,
  showPasswordToggle = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  returnKeyType,
  onSubmitEditing,
  editable = true,
  multiline = false,
  numberOfLines = 1,
}: TextFieldProps) {
  const { palette } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const [obscured, setObscured] = useState(secureTextEntry);

  const borderColor = error
    ? palette.overdue
    : focused
      ? palette.link
      : palette.border;
  const borderWidth = error || focused ? 2 : 1;

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text
          style={[
            typography.label,
            { color: editable ? palette.textPrimary : palette.textSecondary },
          ]}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputBox,
          multiline ? styles.multilineBox : styles.singleLineBox,
          {
            borderColor,
            borderWidth,
            backgroundColor:
              focused && editable ? palette.surface : palette.surfaceVariant,
          },
        ]}
      >
        {leftIcon ? (
          <Feather
            name={leftIcon}
            size={18}
            color={palette.textSecondary}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.textSecondary}
          secureTextEntry={showPasswordToggle ? obscured : secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          editable={editable}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            typography.bodyLg,
            styles.input,
            multiline && styles.multilineInput,
            { color: editable ? palette.textPrimary : palette.textSecondary },
          ]}
        />

        {showPasswordToggle ? (
          <Pressable
            onPress={() => setObscured((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={obscured ? 'Show password' : 'Hide password'}
            style={styles.iconButton}
          >
            <Feather
              name={obscured ? 'eye' : 'eye-off'}
              size={20}
              color={palette.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text style={[typography.caption, { color: palette.overdue }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
  },
  singleLineBox: {
    height: 52,
  },
  multilineBox: {
    minHeight: 88,
    paddingVertical: spacing.sm,
    alignItems: 'flex-start',
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
  },
  multilineInput: {
    minHeight: 68,
    paddingTop: spacing.xs,
  },
  iconButton: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
