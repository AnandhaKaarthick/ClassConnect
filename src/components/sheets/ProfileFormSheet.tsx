import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../stores/useThemeStore';
import { spacing, typography } from '../../theme';
import type { UserProfile } from '../../types';
import { validateName } from '../../utils/validators';
import { Chip } from '../Chip';
import { TextField } from '../TextField';
import { BottomSheet } from './BottomSheet';

interface ProfileFormSheetProps {
  visible: boolean;
  user: UserProfile;
  onClose: () => void;
  onSave: (patch: {
    name: string;
    course: string;
    year: string;
    college: string;
  }) => Promise<void>;
}

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year'] as const;

export function ProfileFormSheet(props: ProfileFormSheetProps) {
  if (!props.visible) {
    return null;
  }
  return <ProfileFormContent key={props.user.id} {...props} />;
}

function ProfileFormContent({
  visible,
  user,
  onClose,
  onSave,
}: ProfileFormSheetProps) {
  const { palette } = useAppTheme();
  const [name, setName] = useState(user.name);
  const [course, setCourse] = useState(user.course);
  const [year, setYear] = useState(user.year);
  const [college, setCollege] = useState(user.college);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    const err = validateName(name);
    setNameError(err);
    if (err) {
      return;
    }

    setSaving(true);
    try {
      await onSave({ name, course, year, college });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      title="Edit Profile"
      onClose={onClose}
      onSave={handleSubmit}
      saveDisabled={saving}
    >
      <TextField
        label="Full name *"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (nameError) setNameError(null);
        }}
        placeholder="Enter your full name"
        error={nameError}
      />

      <TextField
        label="Email (read-only)"
        value={user.email}
        onChangeText={() => {}}
        editable={false}
      />

      <TextField
        label="Course"
        value={course}
        onChangeText={setCourse}
        placeholder="e.g. B.Tech CSE"
      />

      <View style={styles.section}>
        <Text style={[typography.label, { color: palette.textPrimary }]}>
          Year
        </Text>
        <View style={styles.yearRow}>
          {YEAR_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={year === option}
              onPress={() => setYear(option)}
            />
          ))}
        </View>
      </View>

      <TextField
        label="College"
        value={college}
        onChangeText={setCollege}
        placeholder="Enter college or school name"
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  yearRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
