import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { AppLogo } from '../../src/components/AppLogo';
import { AssignmentTile } from '../../src/components/AssignmentTile';
import { Button } from '../../src/components/Button';
import { FloatingActionButton } from '../../src/components/FloatingActionButton';
import { AssignmentFormSheet } from '../../src/components/sheets/AssignmentFormSheet';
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
import { formatDashboardDate, formatTimeRange } from '../../src/utils/dates';
import {
  getAssignmentCounts,
  getTodayClasses,
  getUpcomingDeadlines,
} from '../../src/utils/selectors';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function splitTimePeriod(hhmm: string): { time: string; period: string } {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    return { time: hhmm, period: '' };
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return {
    time: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    period,
  };
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDark, palette, toggleTheme } = useAppTheme();
  const {
    isCompact,
    isTablet,
    isDesktop,
    paneWidth,
    horizontalPadding,
    contentMaxWidth,
  } = useResponsive();
  const isSplitLayout = paneWidth >= 700;

  const user = useAuthStore((s) => s.user);
  const loadSampleData = useAuthStore((s) => s.loadSampleData);
  const subjects = useSubjectStore((s) => s.subjects);
  const assignments = useAssignmentStore((s) => s.assignments);
  const addAssignment = useAssignmentStore((s) => s.addAssignment);
  const toggleComplete = useAssignmentStore((s) => s.toggleComplete);
  const { showSnackbar } = useSnackbar();

  const [now, setNow] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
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

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date());
      }
    });
    return () => sub.remove();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setNow(new Date());
    setRefreshing(false);
  };

  const firstName = useMemo(() => {
    const full = user?.name?.trim() ?? 'Student';
    return full.split(/\s+/)[0] || 'Student';
  }, [user?.name]);

  const initials = useMemo(() => getInitials(user?.name ?? ''), [user?.name]);

  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof subjects)[number]>();
    for (const s of subjects) {
      map.set(s.id, s);
    }
    return map;
  }, [subjects]);

  const counts = useMemo(
    () => getAssignmentCounts(assignments, now),
    [assignments, now]
  );
  const upcoming = useMemo(
    () => getUpcomingDeadlines(assignments, 5),
    [assignments]
  );
  const todayClasses = useMemo(
    () => getTodayClasses(subjects, now),
    [subjects, now]
  );

  const completedPct =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const firstOverdue = useMemo(() => {
    const item = upcoming.find(
      (a) => new Date(a.deadline).getTime() < now.getTime()
    );
    if (!item) return null;
    const subjName = subjectMap.get(item.subjectId)?.name ?? '';
    return subjName ? `${item.title} · ${subjName}` : item.title;
  }, [upcoming, now, subjectMap]);

  const handleToggleComplete = async (assignmentId: string) => {
    if (!user) return;
    const updated = await toggleComplete(user.id, assignmentId);
    if (updated) {
      showSnackbar({
        message: updated.isCompleted ? 'Marked completed' : 'Marked pending',
        actionLabel: 'Undo',
        onAction: () => {
          toggleComplete(user.id, assignmentId).catch(() => {});
        },
      });
    }
  };

  const handleOpenAddAssignment = () => {
    if (subjects.length === 0) {
      showSnackbar({
        message: 'Add a subject first',
        actionLabel: 'Add Subject',
        onAction: () => router.push('/(tabs)/subjects'),
      });
      return;
    }
    setSheetVisible(true);
  };

  const pendingTile = (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/(tabs)/assignments',
          params: { status: 'pending' },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`Pending Tasks: ${counts.pending}`}
      style={({ pressed }) => [
        styles.bentoTall,
        elevation.card,
        {
          padding: isCompact ? spacing.md : spacing.lg,
          backgroundColor: pressed ? palette.surfacePressed : palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.bentoTallTop}>
        <View style={[styles.iconBox, { backgroundColor: palette.pendingBg }]}>
          <Feather name="clock" size={20} color={palette.pending} />
        </View>
        <View
          style={[styles.pillBadge, { backgroundColor: palette.pendingBg }]}
        >
          <Text style={[typography.caption, { color: palette.pending }]}>
            Active
          </Text>
        </View>
      </View>

      <View style={styles.bentoTallBottom}>
        <Text style={[typography.display, { color: palette.heading }]}>
          {counts.pending}
        </Text>
        <Text style={[typography.label, { color: palette.textPrimary }]}>
          Pending Tasks
        </Text>
        <Text
          style={[typography.caption, { color: palette.textSecondary }]}
          numberOfLines={1}
        >
          {counts.dueSoon > 0
            ? `${counts.dueSoon} due soon`
            : 'Stay on track'}
        </Text>
      </View>
    </Pressable>
  );

  const subjectsTile = (
    <Pressable
      onPress={() => router.push('/(tabs)/subjects')}
      accessibilityRole="button"
      accessibilityLabel={`Subjects: ${subjects.length}`}
      style={({ pressed }) => [
        isDesktop ? styles.bentoDesktopTile : styles.bentoCompact,
        elevation.card,
        {
          padding: isCompact ? spacing.md : spacing.lg,
          backgroundColor: pressed ? palette.surfacePressed : palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      {isDesktop ? (
        <>
          <View style={styles.bentoTallTop}>
            <View
              style={[
                styles.iconBox,
                { backgroundColor: palette.primaryContainer },
              ]}
            >
              <Feather name="book-open" size={20} color={palette.link} />
            </View>
            <View
              style={[
                styles.pillBadge,
                { backgroundColor: palette.primaryContainer },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: palette.onPrimaryContainer },
                ]}
              >
                Enrolled
              </Text>
            </View>
          </View>
          <View style={styles.bentoTallBottom}>
            <Text style={[typography.display, { color: palette.heading }]}>
              {subjects.length}
            </Text>
            <Text style={[typography.label, { color: palette.textPrimary }]}>
              Subjects
            </Text>
            <Text
              style={[typography.caption, { color: palette.textSecondary }]}
              numberOfLines={1}
            >
              {todayClasses.length} classes today
            </Text>
          </View>
        </>
      ) : (
        <>
          <View style={styles.bentoCompactText}>
            <Text
              style={[typography.caption, { color: palette.textSecondary }]}
            >
              Subjects
            </Text>
            <Text style={[typography.display, { color: palette.heading }]}>
              {subjects.length}
            </Text>
          </View>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: palette.primaryContainer },
            ]}
          >
            <Feather name="book-open" size={20} color={palette.link} />
          </View>
        </>
      )}
    </Pressable>
  );

  const completedTile = (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/(tabs)/assignments',
          params: { status: 'completed' },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`Completed: ${counts.completed}`}
      style={({ pressed }) => [
        isDesktop ? styles.bentoDesktopTile : styles.bentoCompact,
        elevation.card,
        {
          padding: isCompact ? spacing.md : spacing.lg,
          backgroundColor: pressed ? palette.surfacePressed : palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      {isDesktop ? (
        <>
          <View style={styles.bentoTallTop}>
            <View
              style={[styles.iconBox, { backgroundColor: palette.completedBg }]}
            >
              <Feather
                name="check-circle"
                size={20}
                color={palette.completed}
              />
            </View>
            <View
              style={[
                styles.pillBadge,
                { backgroundColor: palette.completedBg },
              ]}
            >
              <Text style={[typography.caption, { color: palette.completed }]}>
                {completedPct}% done
              </Text>
            </View>
          </View>
          <View style={styles.bentoTallBottom}>
            <Text style={[typography.display, { color: palette.heading }]}>
              {counts.completed}
            </Text>
            <Text style={[typography.label, { color: palette.textPrimary }]}>
              Completed
            </Text>
            <Text
              style={[typography.caption, { color: palette.textSecondary }]}
              numberOfLines={1}
            >
              {counts.all} total tasks
            </Text>
          </View>
        </>
      ) : (
        <>
          <View style={styles.bentoCompactText}>
            <Text
              style={[typography.caption, { color: palette.textSecondary }]}
            >
              Completed
            </Text>
            <Text style={[typography.display, { color: palette.heading }]}>
              {counts.completed}
            </Text>
          </View>
          <View
            style={[styles.iconBox, { backgroundColor: palette.completedBg }]}
          >
            <Feather
              name="check-circle"
              size={20}
              color={palette.completed}
            />
          </View>
        </>
      )}
    </Pressable>
  );

  const overdueDesktopTile = (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/(tabs)/assignments',
          params:
            counts.overdue > 0
              ? { status: 'pending', overdueOnly: '1' }
              : { status: 'pending' },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${counts.overdue} overdue assignments`}
      style={({ pressed }) => [
        styles.bentoDesktopTile,
        elevation.card,
        {
          padding: spacing.lg,
          backgroundColor: pressed ? palette.surfacePressed : palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.bentoTallTop}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor:
                counts.overdue > 0 ? palette.overdueBg : palette.completedBg,
            },
          ]}
        >
          <Feather
            name={counts.overdue > 0 ? 'alert-circle' : 'check-circle'}
            size={20}
            color={counts.overdue > 0 ? palette.overdue : palette.completed}
          />
        </View>
        <View
          style={[
            styles.pillBadge,
            {
              backgroundColor:
                counts.overdue > 0 ? palette.overdueBg : palette.completedBg,
            },
          ]}
        >
          <Text
            style={[
              typography.caption,
              {
                color: counts.overdue > 0 ? palette.overdue : palette.completed,
              },
            ]}
          >
            {counts.overdue > 0 ? 'Action needed' : 'On track'}
          </Text>
        </View>
      </View>

      <View style={styles.bentoTallBottom}>
        <Text
          style={[
            typography.display,
            { color: counts.overdue > 0 ? palette.overdue : palette.heading },
          ]}
        >
          {counts.overdue}
        </Text>
        <Text style={[typography.label, { color: palette.textPrimary }]}>
          Overdue
        </Text>
        <Text
          style={[typography.caption, { color: palette.textSecondary }]}
          numberOfLines={1}
        >
          {firstOverdue ?? 'All deadlines on track'}
        </Text>
      </View>
    </Pressable>
  );

  const overdueStrip = (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/(tabs)/assignments',
          params:
            counts.overdue > 0
              ? { status: 'pending', overdueOnly: '1' }
              : { status: 'pending' },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${counts.overdue} overdue assignments`}
      style={({ pressed }) => [
        styles.overdueStrip,
        elevation.card,
        {
          padding: isCompact ? spacing.md : spacing.lg,
          backgroundColor: pressed ? palette.surfacePressed : palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.overdueLeft}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor:
                counts.overdue > 0 ? palette.overdueBg : palette.completedBg,
            },
          ]}
        >
          <Feather
            name={counts.overdue > 0 ? 'alert-circle' : 'check-circle'}
            size={20}
            color={counts.overdue > 0 ? palette.overdue : palette.completed}
          />
        </View>
        <View style={styles.overdueTextWrap}>
          <Text
            style={[
              typography.label,
              {
                color: counts.overdue > 0 ? palette.overdue : palette.completed,
              },
            ]}
          >
            {counts.overdue > 0
              ? `${counts.overdue} Overdue ${counts.overdue === 1 ? 'Assignment' : 'Assignments'}`
              : '0 Overdue Assignments'}
          </Text>
          <Text
            style={[typography.caption, { color: palette.textSecondary }]}
            numberOfLines={1}
          >
            {firstOverdue ?? 'All deadlines are on track'}
          </Text>
        </View>
      </View>
      <Feather
        name="chevron-right"
        size={20}
        color={palette.textSecondary}
      />
    </Pressable>
  );

  const upcomingSection = (
    <View style={[styles.section, isSplitLayout && styles.splitCol]}>
      <View style={styles.sectionHeader}>
        <Text style={[typography.titleLg, { color: palette.heading }]}>
          Upcoming Deadlines
        </Text>
        <Button
          title="View all"
          rightIcon="chevron-right"
          variant="text"
          onPress={() => router.push('/(tabs)/assignments')}
        />
      </View>

      {upcoming.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            elevation.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Feather
            name="check-circle"
            size={22}
            color={palette.completed}
          />
          <Text
            style={[
              typography.bodyMd,
              { color: palette.textSecondary, flex: 1 },
            ]}
          >
            You&apos;re all caught up — no pending deadlines.
          </Text>
        </View>
      ) : (
        <View style={styles.listGap}>
          {upcoming.map((item) => (
            <AssignmentTile
              key={item.id}
              assignment={item}
              subject={subjectMap.get(item.subjectId)}
              now={now}
              onToggleComplete={() => handleToggleComplete(item.id)}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/assignments',
                  params: { subjectId: item.subjectId },
                })
              }
            />
          ))}
        </View>
      )}
    </View>
  );

  const todayClassesSection = (
    <View style={[styles.section, isSplitLayout && styles.splitCol]}>
      <Text style={[typography.titleLg, { color: palette.heading }]}>
        Today&apos;s Classes
      </Text>

      {todayClasses.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            elevation.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Feather name="calendar" size={22} color={palette.link} />
          <Text
            style={[
              typography.bodyMd,
              { color: palette.textSecondary, flex: 1 },
            ]}
          >
            No classes scheduled today.
          </Text>
        </View>
      ) : (
        <View style={styles.listGap}>
          {todayClasses.map(({ subject, slot }, idx) => {
            const { time, period } = splitTimePeriod(slot.start);
            return (
              <Pressable
                key={`${subject.id}-${slot.start}-${idx}`}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/assignments',
                    params: { subjectId: subject.id },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`${subject.name} at ${formatTimeRange(slot.start, slot.end)}`}
                style={({ pressed }) => [
                  styles.classCard,
                  elevation.card,
                  {
                    backgroundColor: pressed
                      ? palette.surfacePressed
                      : palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.timeBox,
                    { backgroundColor: palette.surfaceVariant },
                  ]}
                >
                  <Text
                    style={[typography.label, { color: palette.heading }]}
                    numberOfLines={1}
                  >
                    {time}
                  </Text>
                  <Text
                    style={[
                      typography.caption,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {period}
                  </Text>
                </View>

                <View
                  style={[styles.classBar, { backgroundColor: subject.color }]}
                />

                <View style={styles.classInfo}>
                  <Text
                    style={[
                      typography.bodyLgSemiBold,
                      { color: palette.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {subject.name}
                  </Text>
                  <Text
                    style={[typography.bodyMd, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    {formatTimeRange(slot.start, slot.end)}
                    {subject.teacher ? ` · ${subject.teacher}` : ''}
                  </Text>
                </View>

                {slot.room ? (
                  <View
                    style={[
                      styles.roomPill,
                      { backgroundColor: palette.primaryContainer },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: palette.onPrimaryContainer },
                      ]}
                      numberOfLines={1}
                    >
                      {slot.room}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollOuter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={palette.heading}
          />
        }
      >
        {/* Layered Curved Navy Hero Header */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: palette.hero,
              paddingTop: insets.top + spacing.md,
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
            pointerEvents="none"
            style={[
              styles.orbBottomLeft,
              { backgroundColor: palette.orbSecondary },
            ]}
          />

          <View
            style={[
              styles.heroInner,
              {
                maxWidth: contentMaxWidth,
                paddingHorizontal: horizontalPadding,
              },
            ]}
          >
            {/* Top Bar */}
            <View style={styles.topBar}>
              {isDesktop ? (
                <Text style={[typography.titleLg, { color: colors.white }]}>
                  Academic Dashboard
                </Text>
              ) : (
                <AppLogo
                  size={34}
                  variant="onNavy"
                  showWordmark
                  wordmarkSize="titleMd"
                />
              )}
              <View style={styles.topBarActions}>
                {isDesktop ? (
                  <Pressable
                    onPress={handleOpenAddAssignment}
                    accessibilityRole="button"
                    accessibilityLabel="New Assignment"
                    style={({ pressed }) => [
                      styles.desktopQuickBtn,
                      {
                        backgroundColor: pressed
                          ? colors.onNavySurface
                          : palette.glassSurface,
                        borderColor: palette.glassBorder,
                      },
                    ]}
                  >
                    <Feather name="plus" size={17} color={colors.white} />
                    <Text style={[typography.label, { color: colors.white }]}>
                      New Assignment
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => {
                      toggleTheme().catch(() => {});
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isDark ? 'Switch to light theme' : 'Switch to dark theme'
                    }
                    style={styles.headerIconBtn}
                  >
                    <Feather
                      name={isDark ? 'sun' : 'moon'}
                      size={20}
                      color={colors.white}
                    />
                  </Pressable>
                )}
                <Pressable
                  onPress={() => router.push('/(tabs)/profile')}
                  accessibilityRole="button"
                  accessibilityLabel="View Profile"
                  style={[
                    styles.avatarPill,
                    {
                      backgroundColor: palette.glassSurface,
                      borderColor: palette.glassBorder,
                    },
                  ]}
                >
                  <Text style={[typography.label, { color: colors.white }]}>
                    {initials}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Frosted Greeting + Progress Card */}
            <View
              style={[
                styles.glassCard,
                {
                  backgroundColor: palette.glassSurface,
                  borderColor: palette.glassBorder,
                },
              ]}
            >
              <View style={styles.glassTop}>
                <View style={styles.greetingText}>
                  <Text style={[typography.caption, { color: colors.navy100 }]}>
                    {formatDashboardDate(now)}
                  </Text>
                  <Text
                    style={[typography.display, { color: colors.white }]}
                    numberOfLines={1}
                  >
                    Hello, {firstName}
                  </Text>
                </View>
                <View
                  style={[
                    styles.progressBadge,
                    {
                      backgroundColor: isDark
                        ? palette.completedBg
                        : colors.onNavySurface,
                      borderColor: palette.glassBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      { color: isDark ? palette.completed : colors.white },
                    ]}
                  >
                    {completedPct}% done
                  </Text>
                </View>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${completedPct}%`,
                      backgroundColor: isDark
                        ? palette.completed
                        : colors.completedBg,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Main Content overlapping Hero */}
        <View
          style={[
            styles.mainBody,
            {
              maxWidth: contentMaxWidth,
              paddingHorizontal: horizontalPadding,
            },
          ]}
        >
          {/* Asymmetric Bento Summary Grid */}
          {isDesktop ? (
            <View style={styles.bentoDesktopRow}>
              <View style={styles.flexOne}>{pendingTile}</View>
              <View style={styles.flexOne}>{subjectsTile}</View>
              <View style={styles.flexOne}>{completedTile}</View>
              <View style={styles.flexOne}>{overdueDesktopTile}</View>
            </View>
          ) : isTablet ? (
            <View style={styles.bentoTablet}>
              <View style={styles.bentoLeftCol}>{pendingTile}</View>
              <View style={styles.bentoRightCol}>
                <View style={styles.bentoRow}>
                  <View style={styles.flexOne}>{subjectsTile}</View>
                  <View style={styles.flexOne}>{completedTile}</View>
                </View>
                {overdueStrip}
              </View>
            </View>
          ) : (
            <View style={styles.bentoMobile}>
              <View style={styles.bentoRow}>
                <View style={styles.flexOne}>{pendingTile}</View>
                <View style={styles.bentoRightStack}>
                  {subjectsTile}
                  {completedTile}
                </View>
              </View>
              {overdueStrip}
            </View>
          )}

          {/* New User Hint */}
          {subjects.length === 0 ? (
            <View
              style={[
                styles.hintCard,
                elevation.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.hintTextWrap}>
                <Text style={[typography.titleMd, { color: palette.heading }]}>
                  Start by adding your subjects
                </Text>
                <Text
                  style={[typography.bodyMd, { color: palette.textSecondary }]}
                >
                  Build your weekly class schedule and track assignments in one
                  place.
                </Text>
              </View>
              <View style={styles.hintActions}>
                <Button
                  title="Add Subject"
                  onPress={() => router.push('/(tabs)/subjects')}
                />
                <Button
                  title="Load Sample Data"
                  variant="secondary"
                  icon="layers"
                  loading={seedingSample}
                  onPress={() => {
                    handleLoadSampleData().catch(() => {});
                  }}
                />
              </View>
            </View>
          ) : null}

          {isSplitLayout ? (
            <View style={styles.splitRow}>
              {upcomingSection}
              {todayClassesSection}
            </View>
          ) : (
            <>
              {upcomingSection}
              {todayClassesSection}
            </>
          )}
        </View>
      </ScrollView>

      <FloatingActionButton
        onPress={handleOpenAddAssignment}
        accessibilityLabel="Add Assignment"
      />

      <AssignmentFormSheet
        visible={sheetVisible}
        subjects={subjects}
        onClose={() => setSheetVisible(false)}
        onGoToSubjects={() => router.push('/(tabs)/subjects')}
        onSave={async (input) => {
          if (!user) return;
          await addAssignment(user.id, input);
          showSnackbar({ message: 'Assignment added' });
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
    paddingBottom: 96,
  },
  hero: {
    overflow: 'hidden',
    borderBottomLeftRadius: radius.heroBottom,
    borderBottomRightRadius: radius.heroBottom,
    paddingBottom: spacing.xxl,
  },
  orbTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 176,
    height: 176,
    borderRadius: 999,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: -48,
    width: 144,
    height: 144,
    borderRadius: 999,
  },
  heroInner: {
    width: '100%',
    alignSelf: 'center',
    gap: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  desktopQuickBtn: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerIconBtn: {
    width: touchTarget.minSize,
    height: touchTarget.minSize,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPill: {
    width: 40,
    height: 40,
    borderRadius: radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  glassTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  greetingText: {
    flex: 1,
    gap: 2,
  },
  progressBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.chip,
    backgroundColor: colors.onNavySurface,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.chip,
  },
  mainBody: {
    width: '100%',
    alignSelf: 'center',
    marginTop: -spacing.lg,
    gap: spacing.xl,
  },
  bentoMobile: {
    gap: spacing.md,
  },
  bentoDesktopRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'stretch',
  },
  bentoDesktopTile: {
    flex: 1,
    minHeight: 164,
    borderRadius: radius.card,
    borderWidth: 1,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  bentoTablet: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'stretch',
  },
  bentoLeftCol: {
    flex: 1,
  },
  bentoRightCol: {
    flex: 2,
    gap: spacing.md,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'stretch',
  },
  bentoRightStack: {
    flex: 1,
    gap: spacing.md,
  },
  flexOne: {
    flex: 1,
  },
  bentoTall: {
    flex: 1,
    minHeight: 164,
    borderRadius: radius.card,
    borderWidth: 1,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  bentoTallTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  bentoTallBottom: {
    gap: 2,
  },
  bentoCompact: {
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  bentoCompactText: {
    flex: 1,
    gap: 2,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
  },
  overdueStrip: {
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  overdueLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  overdueTextWrap: {
    flex: 1,
    gap: 2,
  },
  hintCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  hintTextWrap: {
    gap: spacing.xs,
  },
  hintActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  splitRow: {
    flexDirection: 'row',
    gap: spacing.xl,
    alignItems: 'flex-start',
  },
  splitCol: {
    flex: 1,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listGap: {
    gap: spacing.md,
  },
  emptyCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  classCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  timeBox: {
    minWidth: 64,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: radius.chip,
  },
  classInfo: {
    flex: 1,
    gap: 2,
  },
  roomPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
  },
});
