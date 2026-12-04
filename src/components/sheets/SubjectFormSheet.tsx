import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import Feather from '@expo/vector-icons/Feather';
import { useResponsive } from '../../hooks/useResponsive';
import { useAppTheme } from '../../stores/useThemeStore';
import { colors, radius, spacing, touchTarget, typography } from '../../theme';
import type { ClassSlot, IsoWeekday, Subject } from '../../types';
import { formatTime24, WEEKDAY_SHORT } from '../../utils/dates';
import { validateClassSlot, validateSubjectName } from '../../utils/validators';
import { Button } from '../Button';
import { TextField } from '../TextField';
import { BottomSheet } from './BottomSheet';

interface SubjectFormSheetProps {
  visible: boolean;
  initialSubject?: Subject | null;
  existingSubjects: Subject[];
  onClose: () => void;
  onSave: (input: {
    name: string;
    code: string;
    teacher: string;
    color: string;
    schedule: ClassSlot[];
  }) => Promise<void>;
}

const WEEKDAYS: IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];

function hhmmToDate(hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(Number.isNaN(h) ? 9 : h, Number.isNaN(m) ? 0 : m, 0, 0);
  return d;
}

function dateToHhmm(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function SubjectFormSheet(props: SubjectFormSheetProps) {
  if (!props.visible) {
    return null;
  }
  return (
    <SubjectFormContent
      key={props.initialSubject?.id ?? 'new-subject'}
      {...props}
    />
  );
}

function SubjectFormContent({
  visible,
  initialSubject,
  existingSubjects,
  onClose,
  onSave,
}: SubjectFormSheetProps) {
  const { palette } = useAppTheme();
  const { isCompact } = useResponsive();

  const [name, setName] = useState(initialSubject?.name ?? '');
  const [code, setCode] = useState(initialSubject?.code ?? '');
  const [teacher, setTeacher] = useState(initialSubject?.teacher ?? '');
  const [color, setColor] = useState<string>(
    initialSubject?.color ?? colors.subjectPalette[0]
  );
  const [schedule, setSchedule] = useState<ClassSlot[]>(() =>
    initialSubject ? initialSubject.schedule.map((s) => ({ ...s })) : []
  );
  const [nameError, setNameError] = useState<string | null>(null);
  const [slotErrors, setSlotErrors] = useState<Record<number, string | null>>({});
  const [saving, setSaving] = useState(false);

  const [timePicker, setTimePicker] = useState<{
    index: number;
    field: 'start' | 'end';
  } | null>(null);

  const handleAddSlot = () => {
    setSchedule((prev) => [
      ...prev,
      { weekday: 1, start: '09:00', end: '10:00', room: '' },
    ]);
  };

  const handleRemoveSlot = (index: number) => {
    setSchedule((prev) => prev.filter((_, i) => i !== index));
    setSlotErrors((prev) => {
      const next: Record<number, string | null> = {};
      Object.entries(prev).forEach(([key, val]) => {
        const k = Number(key);
        if (k < index) next[k] = val;
        if (k > index) next[k - 1] = val;
      });
      return next;
    });
  };

  const updateSlot = (index: number, patch: Partial<ClassSlot>) => {
    setSchedule((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, ...patch } : slot))
    );
    setSlotErrors((prev) => ({ ...prev, [index]: null }));
  };

  const handleTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    const active = timePicker;
    if (Platform.OS === 'android') {
      setTimePicker(null);
    }
    if (!active || event.type === 'dismissed' || !selected) {
      return;
    }
    updateSlot(active.index, { [active.field]: dateToHhmm(selected) });
  };

  const handleSubmit = async () => {
    const existingNames = existingSubjects.map((s) => s.name);
    const nErr = validateSubjectName(name, existingNames, initialSubject?.name);
    const nextSlotErrors: Record<number, string | null> = {};
    let hasSlotErr = false;
    schedule.forEach((slot, index) => {
      const err = validateClassSlot(slot);
      if (err) {
        nextSlotErrors[index] = err;
        hasSlotErr = true;
      }
    });

    setNameError(nErr);
    setSlotErrors(nextSlotErrors);
    if (nErr || hasSlotErr) {
      return;
    }

    setSaving(true);
    try {
      await onSave({ name, code, teacher, color, schedule });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      title={initialSubject ? 'Edit Subject' : 'Add Subject'}
      onClose={onClose}
      onSave={handleSubmit}
      saveDisabled={saving}
    >
      <TextField
        label="Subject name *"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (nameError) setNameError(null);
        }}
        placeholder="e.g. Data Structures"
        error={nameError}
      />

      <View style={isCompact ? styles.oneCol : styles.twoCol}>
        <View style={isCompact ? undefined : styles.col}>
          <TextField
            label="Code"
            value={code}
            onChangeText={setCode}
            placeholder="CS301"
            autoCapitalize="characters"
          />
        </View>
        <View style={isCompact ? undefined : styles.col}>
          <TextField
            label="Teacher"
            value={teacher}
            onChangeText={setTeacher}
            placeholder="Dr. Meena"
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[typography.label, { color: palette.textPrimary }]}>
          Accent colour
        </Text>
        <View style={styles.swatches}>
          {colors.subjectPalette.map((swatch) => {
            const selected = swatch === color;
            return (
              <Pressable
                key={swatch}
                onPress={() => setColor(swatch)}
                accessibilityRole="button"
                accessibilityLabel={`Select colour ${swatch}`}
                accessibilityState={{ selected }}
                style={styles.swatchHit}
              >
                <View
                  style={[
                    styles.swatchOuter,
                    selected && { borderColor: palette.heading, borderWidth: 2 },
                  ]}
                >
                  <View style={[styles.swatchDot, { backgroundColor: swatch }]}>
                    {selected ? (
                      <Feather name="check" size={14} color={colors.white} />
                    ) : null}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[typography.label, { color: palette.textPrimary }]}>
          Class schedule
        </Text>

        {schedule.map((slot, index) => (
          <View
            key={index}
            style={[
              styles.slotCard,
              {
                backgroundColor: palette.surfaceVariant,
                borderColor: palette.border,
              },
            ]}
          >
            <View style={styles.slotTopRow}>
              <View style={styles.dayRow}>
                {WEEKDAYS.map((day) => {
                  const active = slot.weekday === day;
                  return (
                    <Pressable
                      key={day}
                      onPress={() => updateSlot(index, { weekday: day })}
                      accessibilityRole="button"
                      accessibilityLabel={`Day ${WEEKDAY_SHORT[day]}`}
                      style={[
                        styles.dayPill,
                        {
                          backgroundColor: active
                            ? palette.primary
                            : palette.surface,
                          borderColor: active ? palette.primary : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.caption,
                          {
                            color: active
                              ? palette.onPrimary
                              : palette.textPrimary,
                          },
                        ]}
                      >
                        {WEEKDAY_SHORT[day]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Pressable
                onPress={() => handleRemoveSlot(index)}
                accessibilityRole="button"
                accessibilityLabel="Remove time slot"
                style={styles.removeBtn}
              >
                <Feather
                  name="trash-2"
                  size={18}
                  color={palette.overdue}
                />
              </Pressable>
            </View>

            {Platform.OS === 'web' ? (
              <View style={isCompact ? styles.timeCol : styles.timeRow}>
                <View style={isCompact ? undefined : styles.col}>
                  <TextField
                    label="Start (HH:mm)"
                    value={slot.start}
                    onChangeText={(start) => updateSlot(index, { start })}
                    placeholder="09:00"
                  />
                </View>
                <View style={isCompact ? undefined : styles.col}>
                  <TextField
                    label="End (HH:mm)"
                    value={slot.end}
                    onChangeText={(end) => updateSlot(index, { end })}
                    placeholder="10:00"
                  />
                </View>
              </View>
            ) : (
              <View style={isCompact ? styles.timeCol : styles.timeRow}>
                <Pressable
                  onPress={() => setTimePicker({ index, field: 'start' })}
                  accessibilityRole="button"
                  accessibilityLabel="Pick start time"
                  style={[
                    styles.timeButton,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Feather
                    name="clock"
                    size={16}
                    color={palette.textSecondary}
                  />
                  <Text
                    style={[typography.bodyMd, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    Start: {formatTime24(slot.start)}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setTimePicker({ index, field: 'end' })}
                  accessibilityRole="button"
                  accessibilityLabel="Pick end time"
                  style={[
                    styles.timeButton,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Feather
                    name="clock"
                    size={16}
                    color={palette.textSecondary}
                  />
                  <Text
                    style={[typography.bodyMd, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    End: {formatTime24(slot.end)}
                  </Text>
                </Pressable>
              </View>
            )}

            <TextField
              value={slot.room}
              onChangeText={(room) => updateSlot(index, { room })}
              placeholder="Room (e.g. Room 302)"
            />

            {slotErrors[index] ? (
              <Text style={[typography.caption, { color: palette.overdue }]}>
                {slotErrors[index]}
              </Text>
            ) : null}
          </View>
        ))}

        <Button
          title="Add time slot"
          icon="plus"
          variant="text"
          onPress={handleAddSlot}
          style={styles.addSlotBtn}
        />
      </View>

      {timePicker && Platform.OS !== 'web' ? (
        <DateTimePicker
          value={hhmmToDate(schedule[timePicker.index]?.[timePicker.field] ?? '09:00')}
          mode="time"
          is24Hour
          onChange={handleTimeChange}
        />
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  twoCol: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  oneCol: {
    gap: spacing.md,
  },
  col: {
    flex: 1,
  },
  section: {
    gap: spacing.sm,
  },
  swatches: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  swatchHit: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchOuter: {
    width: 38,
    height: 38,
    borderRadius: radius.chip,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 30,
    height: 30,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotCard: {
    borderRadius: radius.input,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  slotTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  dayRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  dayPill: {
    minWidth: 34,
    height: 32,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.button,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  timeCol: {
    gap: spacing.sm,
  },
  timeButton: {
    flex: 1,
    minHeight: touchTarget.minSize,
    borderRadius: radius.input,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addSlotBtn: {
    alignSelf: 'flex-start',
  },
});
