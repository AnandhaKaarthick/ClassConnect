import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { Button } from '../../src/components/Button';
import { Chip } from '../../src/components/Chip';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { ProfileFormSheet } from '../../src/components/sheets/ProfileFormSheet';
import { useResponsive } from '../../src/hooks/useResponsive';
import { useSnackbar } from '../../src/hooks/useSnackbar';
import { useAssignmentStore } from '../../src/stores/useAssignmentStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useSubjectStore } from '../../src/stores/useSubjectStore';
import { useAppTheme } from '../../src/stores/useThemeStore';
import {
  colors,
  elevation,
  radius,
  spacing,
  touchTarget,
  typography,
} from '../../src/theme';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { isDark, mode, palette, setTheme, toggleTheme } = useAppTheme();
  const { isCompact, isDesktop, horizontalPadding, contentMaxWidth } =
    useResponsive();

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const loadSampleData = useAuthStore((s) => s.loadSampleData);
  const logout = useAuthStore((s) => s.logout);
  const subjects = useSubjectStore((s) => s.subjects);
  const assignments = useAssignmentStore((s) => s.assignments);
  const { showSnackbar } = useSnackbar();

  const [editVisible, setEditVisible] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [seedingSample, setSeedingSample] = useState(false);

  const handleLoadSampleData = async () => {
    if (seedingSample) return;
    setSeedingSample(true);
    try {
      await loadSampleData();
      showSnackbar({ message: 'Sample subjects & assignments loaded' });
    } finally {
      setSeedingSample(false);
    }
  };

  const completedPercent = useMemo(() => {
    if (assignments.length === 0) return 0;
    const completedCount = assignments.filter((a) => a.isCompleted).length;
    return Math.round((completedCount / assignments.length) * 100);
  }, [assignments]);

  if (!user) {
    return null;
  }

  const detailRows: {
    icon: keyof typeof Feather.glyphMap;
    label: string;
    value: string;
  }[] = [
    { icon: 'user', label: 'Full name', value: user.name },
    { icon: 'mail', label: 'Email', value: user.email },
    { icon: 'book-open', label: 'Course', value: user.course || 'Not set' },
    { icon: 'calendar', label: 'Year', value: user.year || 'Not set' },
    { icon: 'award', label: 'College', value: user.college || 'Not set' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.scrollOuter}>
        {/* Layered Curved Navy Banner */}
        <View
          style={[
            styles.banner,
            {
              backgroundColor: palette.hero,
              paddingTop: isDesktop ? spacing.lg : insets.top + spacing.md,
              borderBottomWidth: isDark ? 1 : 0,
              borderBottomColor: palette.border,
            },
          ]}
        >
          <View
            pointerEvents="none"
            style={[styles.orbTopRight, { backgroundColor: palette.orbPrimary }]}
          />

          <View
            style={[
              styles.bannerInner,
              {
                maxWidth: contentMaxWidth,
                paddingHorizontal: horizontalPadding,
              },
            ]}
          >
            <Text style={[typography.display, { color: colors.white }]}>
              Profile
            </Text>
            <View style={styles.bannerRight}>
              <View
                style={[
                  styles.studentBadge,
                  {
                    backgroundColor: palette.glassSurface,
                    borderColor: palette.glassBorder,
                  },
                ]}
              >
                <Text style={[typography.caption, { color: colors.white }]}>
                  Student #44
                </Text>
              </View>
              {!isDesktop ? (
                <Pressable
                  onPress={() => {
                    toggleTheme().catch(() => {});
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isDark ? 'Switch to light theme' : 'Switch to dark theme'
                  }
                  style={styles.themeBtn}
                >
                  <Feather
                    name={isDark ? 'sun' : 'moon'}
                    size={20}
                    color={colors.white}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>

        <View
          style={[
            styles.mainBody,
            { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
          ]}
        >
          {/* Overlapping Identity Card */}
          <View
            style={[
              styles.headerCard,
              elevation.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: palette.primary,
                  borderColor: palette.primaryContainer,
                },
              ]}
            >
              <Text style={[typography.display, { color: colors.white }]}>
                {getInitials(user.name)}
              </Text>
            </View>

            <View style={styles.identity}>
              <Text style={[typography.titleLg, { color: palette.heading }]}>
                {user.name}
              </Text>
              <Text
                style={[typography.bodyMd, { color: palette.textSecondary }]}
              >
                {user.email}
              </Text>
            </View>

            {user.course || user.year ? (
              <View style={styles.badges}>
                {user.course ? (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: palette.primaryContainer },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: palette.onPrimaryContainer },
                      ]}
                    >
                      {user.course}
                    </Text>
                  </View>
                ) : null}
                {user.year ? (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: palette.surfaceVariant },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: palette.textPrimary },
                      ]}
                    >
                      {user.year}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            <Button
              title="Edit Profile"
              icon="edit-2"
              variant="secondary"
              onPress={() => setEditVisible(true)}
            />
          </View>

          {/* Row of 3 Stat Bento Tiles */}
          {(() => {
            const statsSection = (
              <View style={styles.statsRow}>
                <View
                  style={[
                    styles.statTile,
                    elevation.card,
                    {
                      paddingHorizontal: isCompact ? spacing.xs : spacing.sm,
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statIcon,
                      { backgroundColor: palette.primaryContainer },
                    ]}
                  >
                    <Feather
                      name="book-open"
                      size={18}
                      color={palette.link}
                    />
                  </View>
                  <Text style={[typography.display, { color: palette.heading }]}>
                    {subjects.length}
                  </Text>
                  <Text
                    style={[typography.caption, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    Subjects
                  </Text>
                </View>

                <View
                  style={[
                    styles.statTile,
                    elevation.card,
                    {
                      paddingHorizontal: isCompact ? spacing.xs : spacing.sm,
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statIcon,
                      { backgroundColor: palette.pendingBg },
                    ]}
                  >
                    <Feather
                      name="check-square"
                      size={18}
                      color={palette.pending}
                    />
                  </View>
                  <Text style={[typography.display, { color: palette.heading }]}>
                    {assignments.length}
                  </Text>
                  <Text
                    style={[typography.caption, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    Assignments
                  </Text>
                </View>

                <View
                  style={[
                    styles.statTile,
                    elevation.card,
                    {
                      paddingHorizontal: isCompact ? spacing.xs : spacing.sm,
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statIcon,
                      { backgroundColor: palette.completedBg },
                    ]}
                  >
                    <Feather
                      name="check-circle"
                      size={18}
                      color={palette.completed}
                    />
                  </View>
                  <Text
                    style={[typography.display, { color: palette.completed }]}
                  >
                    {completedPercent}%
                  </Text>
                  <Text
                    style={[typography.caption, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    Completed
                  </Text>
                </View>
              </View>
            );

            const appearanceSection = (
              <View
                style={[
                  styles.appearanceCard,
                  elevation.card,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View style={styles.appearanceHeader}>
                  <View
                    style={[
                      styles.detailIconBox,
                      { backgroundColor: palette.surfaceVariant },
                    ]}
                  >
                    <Feather
                      name={mode === 'dark' ? 'moon' : 'sun'}
                      size={19}
                      color={palette.link}
                    />
                  </View>
                  <View style={styles.detailText}>
                    <Text
                      style={[typography.label, { color: palette.textPrimary }]}
                    >
                      Appearance
                    </Text>
                    <Text
                      style={[
                        typography.caption,
                        { color: palette.textSecondary },
                      ]}
                    >
                      Switch between Light and Dark themes
                    </Text>
                  </View>
                </View>
                <View style={styles.themeChips}>
                  <Chip
                    label="Light"
                    icon="sun"
                    selected={mode === 'light'}
                    onPress={() => {
                      setTheme('light').catch(() => {});
                    }}
                  />
                  <Chip
                    label="Dark"
                    icon="moon"
                    selected={mode === 'dark'}
                    onPress={() => {
                      setTheme('dark').catch(() => {});
                    }}
                  />
                </View>
              </View>
            );

            const sampleDataSection = (
              <View
                style={[
                  styles.appearanceCard,
                  elevation.card,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View style={styles.appearanceHeader}>
                  <View
                    style={[
                      styles.detailIconBox,
                      { backgroundColor: palette.surfaceVariant },
                    ]}
                  >
                    <Feather
                      name="layers"
                      size={19}
                      color={palette.link}
                    />
                  </View>
                  <View style={styles.detailText}>
                    <Text
                      style={[typography.label, { color: palette.textPrimary }]}
                    >
                      Sample Data
                    </Text>
                    <Text
                      style={[
                        typography.caption,
                        { color: palette.textSecondary },
                      ]}
                    >
                      Load realistic CS subjects, weekly schedule, and
                      assignments
                    </Text>
                  </View>
                </View>
                <Button
                  title="Load Sample Data"
                  icon="folder-plus"
                  variant="secondary"
                  loading={seedingSample}
                  fullWidth
                  onPress={() => {
                    handleLoadSampleData().catch(() => {});
                  }}
                />
              </View>
            );

            const detailsSection = (
              <View
                style={[
                  styles.detailsCard,
                  elevation.card,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                {detailRows.map((row, idx) => (
                  <React.Fragment key={row.label}>
                    {idx > 0 ? (
                      <View
                        style={[
                          styles.divider,
                          { backgroundColor: palette.divider },
                        ]}
                      />
                    ) : null}
                    <View style={styles.detailRow}>
                      <View
                        style={[
                          styles.detailIconBox,
                          { backgroundColor: palette.surfaceVariant },
                        ]}
                      >
                        <Feather
                          name={row.icon}
                          size={19}
                          color={palette.link}
                        />
                      </View>
                      <View style={styles.detailText}>
                        <Text
                          style={[
                            typography.caption,
                            { color: palette.textSecondary },
                          ]}
                        >
                          {row.label}
                        </Text>
                        <Text
                          style={[
                            typography.bodyLg,
                            { color: palette.textPrimary },
                          ]}
                        >
                          {row.value}
                        </Text>
                      </View>
                    </View>
                  </React.Fragment>
                ))}
              </View>
            );

            const logoutSection = (
              <>
                <Text
                  style={[
                    typography.caption,
                    styles.versionText,
                    { color: palette.textSecondary },
                  ]}
                >
                  ClassConnect v1.0 · Data stored on this device
                </Text>

                <Button
                  title="Log out"
                  icon="log-out"
                  variant="dangerOutline"
                  fullWidth
                  onPress={() => setLogoutVisible(true)}
                />
              </>
            );

            if (isDesktop) {
              return (
                <View style={styles.desktopGrid}>
                  <View style={styles.desktopLeftCol}>
                    {statsSection}
                    {detailsSection}
                  </View>
                  <View style={styles.desktopRightCol}>
                    {appearanceSection}
                    {sampleDataSection}
                    {logoutSection}
                  </View>
                </View>
              );
            }

            return (
              <>
                {statsSection}
                {appearanceSection}
                {sampleDataSection}
                {detailsSection}
                {logoutSection}
              </>
            );
          })()}
        </View>
      </ScrollView>

      <ProfileFormSheet
        visible={editVisible}
        user={user}
        onClose={() => setEditVisible(false)}
        onSave={async (patch) => {
          await updateProfile(patch);
          showSnackbar({ message: 'Profile updated' });
        }}
      />

      <ConfirmDialog
        visible={logoutVisible}
        title="Log out of ClassConnect?"
        message="Your subjects and assignments stay saved on this device."
        confirmLabel="Log out"
        destructive
        onCancel={() => setLogoutVisible(false)}
        onConfirm={async () => {
          setLogoutVisible(false);
          await logout();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollOuter: {
    paddingBottom: spacing.xxl,
  },
  banner: {
    overflow: 'hidden',
    borderBottomLeftRadius: radius.heroBottom,
    borderBottomRightRadius: radius.heroBottom,
    paddingBottom: spacing.xxl + spacing.sm,
  },
  orbTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 999,
  },
  bannerInner: {
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  studentBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  themeBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.xs,
  },
  mainBody: {
    width: '100%',
    alignSelf: 'center',
    marginTop: -spacing.xl,
    gap: spacing.lg,
  },
  headerCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: radius.chip,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  desktopGrid: {
    flexDirection: 'row',
    gap: spacing.xl,
    alignItems: 'flex-start',
  },
  desktopLeftCol: {
    flex: 1.2,
    gap: spacing.lg,
  },
  desktopRightCol: {
    flex: 0.9,
    gap: spacing.lg,
  },
  statTile: {
    flex: 1,
    borderRadius: radius.card,
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appearanceCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  appearanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  themeChips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailsCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  detailIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailText: {
    flex: 1,
  },
  divider: {
    height: 1,
  },
  versionText: {
    textAlign: 'center',
  },
});
