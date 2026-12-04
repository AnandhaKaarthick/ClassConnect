import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import Feather from '@expo/vector-icons/Feather';
import { useResponsive } from '../../hooks/useResponsive';
import { useAppTheme } from '../../stores/useThemeStore';
import { colors, radius, spacing, touchTarget, typography } from '../../theme';
import type { Assignment, Subject } from '../../types';
import { validateAssignmentInput } from '../../utils/validators';
import { Chip } from '../Chip';
import { EmptyState } from '../EmptyState';
import { TextField } from '../TextField';
import { BottomSheet } from './BottomSheet';

interface AssignmentFormSheetProps {
  visible: boolean;
  initialAssignment?: Assignment | null;
  subjects: Subject[];
  defaultSubjectId?: string | null;
  onClose: () => void;
  onGoToSubjects: () => void;
  onSave: (input: {
    title: string;
    description: string;
    subjectId: string;
    deadline: string;
    isCompleted?: boolean;
  }) => Promise<void>;
}

function getDefaultDeadline(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(23, 59, 0, 0);
  return d;
}

export function AssignmentFormSheet(props: AssignmentFormSheetProps) {
  if (!props.visible) {
    return null;
  }
  return (
    <AssignmentFormContent
      key={props.initialAssignment?.id ?? `new-${props.defaultSubjectId ?? 'any'}`}
      {...props}
    />
  );
}

function AssignmentFormContent({
  visible,
  initialAssignment,
  subjects,
  defaultSubjectId,
  onClose,
  onGoToSubjects,
  onSave,
}: AssignmentFormSheetProps) {
  const { palette } = useAppTheme();
  const { isCompact } = useResponsive();

  const fallbackSubj =
    (defaultSubjectId && subjects.some((s) => s.id === defaultSubjectId)
      ? defaultSubjectId
      : subjects[0]?.id) ?? '';

  const [title, setTitle] = useState(initialAssignment?.title ?? '');
  const [description, setDescription] = useState(
    initialAssignment?.description ?? ''
  );
  const [subjectId, setSubjectId] = useState(
    initialAssignment?.subjectId ?? fallbackSubj
  );
  const [deadlineDate, setDeadlineDate] = useState<Date>(() =>
    initialAssignment
      ? new Date(initialAssignment.deadline)
      : getDefaultDeadline()
  );
  const [webDateText, setWebDateText] = useState(() =>
    format(
      initialAssignment
        ? new Date(initialAssignment.deadline)
        : getDefaultDeadline(),
      'yyyy-MM-dd'
    )
  );
  const [webTimeText, setWebTimeText] = useState(() =>
    format(
      initialAssignment
        ? new Date(initialAssignment.deadline)
        : getDefaultDeadline(),
      'HH:mm'
    )
  );
  const [isCompleted, setIsCompleted] = useState(
    initialAssignment?.isCompleted ?? false
  );
  const [errors, setErrors] = useState<{
    title: string | null;
    subjectId: string | null;
    deadline: string | null;
  }>({ title: null, subjectId: null, deadline: null });
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    const mode = pickerMode;
    if (Platform.OS === 'android') {
      setPickerMode(null);
    }
    if (!mode || event.type === 'dismissed' || !selected) {
      return;
    }
    setDeadlineDate((prev) => {
      const next = new Date(prev);
      if (mode === 'date') {
        next.setFullYear(
          selected.getFullYear(),
          selected.getMonth(),
          selected.getDate()
        );
      } else {
        next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
      }
      return next;
    });
    if (errors.deadline) {
      setErrors((prev) => ({ ...prev, deadline: null }));
    }
  };

  const handleSubmit = async () => {
    const deadlineIso = deadlineDate.toISOString();
    const validation = validateAssignmentInput({
      title,
      subjectId,
      deadline: deadlineIso,
    });
    setErrors(validation);
    if (validation.title || validation.subjectId || validation.deadline) {
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title,
        description,
        subjectId,
        deadline: deadlineIso,
        isCompleted: initialAssignment ? isCompleted : false,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const noSubjects = subjects.length === 0;

  return (
    <BottomSheet
      visible={visible}
      title={initialAssignment ? 'Edit Assignment' : 'Add Assignment'}
      onClose={onClose}
      onSave={noSubjects ? undefined : handleSubmit}
      hideFooter={noSubjects}
      saveDisabled={saving}
    >
      {noSubjects ? (
        <EmptyState
          icon="book-open"
          title="Add a subject first"
          hint="Create at least one subject before adding an assignment."
          actionLabel="Add Subject"
          onAction={() => {
            onClose();
            onGoToSubjects();
          }}
        />
      ) : (
        <>
          <TextField
            label="Title *"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) setErrors((prev) => ({ ...prev, title: null }));
            }}
            placeholder="e.g. Binary Search Tree Lab"
            error={errors.title}
          />

          <TextField
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Optional notes or submission details"
            multiline
            numberOfLines={3}
          />

          <View style={styles.section}>
            <Text style={[typography.label, { color: palette.textPrimary }]}>
              Subject *
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subjectChips}
            >
              {subjects.map((subject) => (
                <Chip
                  key={subject.id}
                  label={subject.name}
                  dotColor={subject.color}
                  selected={subjectId === subject.id}
                  onPress={() => {
                    setSubjectId(subject.id);
                    if (errors.subjectId) {
                      setErrors((prev) => ({ ...prev, subjectId: null }));
                    }
                  }}
                />
              ))}
            </ScrollView>
            {errors.subjectId ? (
              <Text style={[typography.caption, { color: palette.overdue }]}>
                {errors.subjectId}
              </Text>
            ) : null}
          </View>

          {Platform.OS === 'web' ? (
            <View style={isCompact ? styles.oneCol : styles.twoCol}>
              <View style={isCompact ? styles.section : styles.col}>
                <TextField
                  label="Date (YYYY-MM-DD) *"
                  value={webDateText}
                  onChangeText={(text) => {
                    setWebDateText(text);
                    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
                    if (match) {
                      setDeadlineDate((prev) => {
                        const next = new Date(prev);
                        next.setFullYear(
                          Number(match[1]),
                          Number(match[2]) - 1,
                          Number(match[3])
                        );
                        return next;
                      });
                    }
                  }}
                  placeholder="2026-12-05"
                />
              </View>
              <View style={isCompact ? styles.section : styles.col}>
                <TextField
                  label="Time (HH:mm) *"
                  value={webTimeText}
                  onChangeText={(text) => {
                    setWebTimeText(text);
                    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text.trim());
                    if (match) {
                      setDeadlineDate((prev) => {
                        const next = new Date(prev);
                        next.setHours(Number(match[1]), Number(match[2]), 0, 0);
                        return next;
                      });
                    }
                  }}
                  placeholder="23:59"
                />
              </View>
            </View>
          ) : (
            <View style={isCompact ? styles.oneCol : styles.twoCol}>
              <View style={isCompact ? styles.section : styles.col}>
                <Text style={[typography.label, { color: palette.textPrimary }]}>
                  Date *
                </Text>
                <Pressable
                  onPress={() => setPickerMode('date')}
                  accessibilityRole="button"
                  accessibilityLabel="Pick deadline date"
                  style={[
                    styles.pickerBtn,
                    {
                      backgroundColor: palette.surfaceVariant,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Feather
                    name="calendar"
                    size={18}
                    color={palette.textSecondary}
                  />
                  <Text
                    style={[typography.bodyMd, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {format(deadlineDate, 'EEE, d MMM yyyy')}
                  </Text>
                </Pressable>
              </View>

              <View style={isCompact ? styles.section : styles.col}>
                <Text style={[typography.label, { color: palette.textPrimary }]}>
                  Time *
                </Text>
                <Pressable
                  onPress={() => setPickerMode('time')}
                  accessibilityRole="button"
                  accessibilityLabel="Pick deadline time"
                  style={[
                    styles.pickerBtn,
                    {
                      backgroundColor: palette.surfaceVariant,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Feather
                    name="clock"
                    size={18}
                    color={palette.textSecondary}
                  />
                  <Text
                    style={[typography.bodyMd, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {format(deadlineDate, 'h:mm a')}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {errors.deadline ? (
            <Text style={[typography.caption, { color: palette.overdue }]}>
              {errors.deadline}
            </Text>
          ) : null}

          {initialAssignment ? (
            <View
              style={[
                styles.switchRow,
                {
                  backgroundColor: palette.surfaceVariant,
                  borderColor: palette.border,
                },
              ]}
            >
              <Text style={[typography.bodyLg, { color: palette.textPrimary }]}>
                Mark as completed
              </Text>
              <Switch
                value={isCompleted}
                onValueChange={setIsCompleted}
                trackColor={{ false: palette.border, true: palette.primary }}
                thumbColor={colors.white}
              />
            </View>
          ) : null}

          {pickerMode && Platform.OS !== 'web' ? (
            <DateTimePicker
              value={deadlineDate}
              mode={pickerMode}
              onChange={handlePickerChange}
            />
          ) : null}
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  subjectChips: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  oneCol: {
    gap: spacing.md,
  },
  col: {
    flex: 1,
    gap: spacing.xs,
  },
  pickerBtn: {
    minHeight: touchTarget.minSize,
    borderRadius: radius.input,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  switchRow: {
    minHeight: touchTarget.minSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.input,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
  },
});
