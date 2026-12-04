import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActionMenuModal } from '../../src/components/ActionMenuModal';
import { AssignmentTile } from '../../src/components/AssignmentTile';
import { Chip } from '../../src/components/Chip';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { EmptyState } from '../../src/components/EmptyState';
import { FloatingActionButton } from '../../src/components/FloatingActionButton';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { AssignmentFormSheet } from '../../src/components/sheets/AssignmentFormSheet';
import { TextField } from '../../src/components/TextField';
import { useResponsive } from '../../src/hooks/useResponsive';
import { useSnackbar } from '../../src/hooks/useSnackbar';
import { useAssignmentStore } from '../../src/stores/useAssignmentStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useSubjectStore } from '../../src/stores/useSubjectStore';
import { useAppTheme } from '../../src/stores/useThemeStore';
import { radius, spacing, touchTarget, typography } from '../../src/theme';
import type { Assignment } from '../../src/types';
import {
  type AssignmentTab,
  filterAndSortAssignments,
  getAssignmentCounts,
} from '../../src/utils/selectors';

export default function AssignmentsScreen() {
  const router = useRouter();
  const { palette } = useAppTheme();
  const { isDesktop, assignmentColumns, horizontalPadding, contentMaxWidth } =
    useResponsive();
  const params = useLocalSearchParams<{
    subjectId?: string;
    status?: string;
    overdueOnly?: string;
  }>();

  const user = useAuthStore((s) => s.user);
  const subjects = useSubjectStore((s) => s.subjects);
  const assignments = useAssignmentStore((s) => s.assignments);
  const addAssignment = useAssignmentStore((s) => s.addAssignment);
  const editAssignment = useAssignmentStore((s) => s.editAssignment);
  const toggleComplete = useAssignmentStore((s) => s.toggleComplete);
  const deleteAssignment = useAssignmentStore((s) => s.deleteAssignment);
  const restoreAssignment = useAssignmentStore((s) => s.restoreAssignment);
  const { showSnackbar } = useSnackbar();

  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);

  const [formVisible, setFormVisible] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [menuAssignment, setMenuAssignment] = useState<Assignment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);

  const selectedSubjectId =
    typeof params.subjectId === 'string' && params.subjectId.length > 0
      ? params.subjectId
      : null;

  const overdueOnly = params.overdueOnly === '1';

  const activeTab: AssignmentTab = overdueOnly
    ? 'pending'
    : params.status === 'pending' || params.status === 'completed'
      ? params.status
      : 'all';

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

  const filteredAssignments = useMemo(
    () =>
      filterAndSortAssignments(assignments, subjects, {
        query,
        subjectId: selectedSubjectId,
        tab: activeTab,
        overdueOnly,
        now,
      }),
    [assignments, subjects, query, selectedSubjectId, activeTab, overdueOnly, now]
  );

  const clearFilters = () => {
    setQuery('');
    router.setParams({
      subjectId: undefined,
      status: undefined,
      overdueOnly: undefined,
    });
  };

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

  const handleConfirmDelete = async () => {
    if (!user || !deleteTarget) return;
    const targetId = deleteTarget.id;
    setDeleteTarget(null);
    const removed = await deleteAssignment(user.id, targetId);
    if (removed) {
      showSnackbar({
        message: 'Assignment deleted',
        actionLabel: 'Undo',
        onAction: () => {
          restoreAssignment(user.id, removed).catch(() => {});
        },
      });
    }
  };

  const openAddSheet = () => {
    setEditingAssignment(null);
    setFormVisible(true);
  };

  const tabs: { key: AssignmentTab; label: string; flex: number }[] = [
    { key: 'all', label: 'All', flex: 0.72 },
    { key: 'pending', label: `Pending (${counts.pending})`, flex: 1.12 },
    { key: 'completed', label: `Completed (${counts.completed})`, flex: 1.32 },
  ];

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <ScreenHeader
        title="Assignments"
        subtitle={`${counts.pending} pending · ${counts.overdue} overdue`}
        badgeLabel={`${counts.all} total`}
      />

      <View
        style={[
          styles.controls,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
        ]}
      >
        <View style={isDesktop ? styles.desktopTopRow : styles.mobileTopCol}>
          <View style={isDesktop ? styles.desktopSearchBox : undefined}>
            <TextField
              value={query}
              onChangeText={setQuery}
              placeholder="Search by subject or title"
              leftIcon="search"
            />
          </View>

          <View
            style={[
              styles.tabsBar,
              isDesktop && styles.desktopTabsBar,
              {
                backgroundColor: palette.surfaceVariant,
                borderColor: palette.border,
                borderWidth: palette.mode === 'dark' ? 1 : 0,
              },
            ]}
            accessibilityRole="tablist"
          >
            {tabs.map((t) => {
              const selected = activeTab === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => {
                    router.setParams({
                      status: t.key,
                      overdueOnly:
                        t.key === 'pending' && overdueOnly ? '1' : undefined,
                    });
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  style={[
                    styles.tabBtn,
                    { flex: t.flex },
                    selected && { backgroundColor: palette.primary },
                  ]}
                >
                  <Text
                    style={[
                      typography.label,
                      {
                        color: selected
                          ? palette.onPrimary
                          : palette.textPrimary,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <Chip
            label="All subjects"
            selected={selectedSubjectId === null && !overdueOnly}
            onPress={() => {
              router.setParams({ subjectId: undefined, overdueOnly: undefined });
            }}
          />
          {overdueOnly ? (
            <Chip
              label="Overdue only ✕"
              dotColor={palette.overdue}
              selected
              onPress={() => {
                router.setParams({ overdueOnly: undefined });
              }}
            />
          ) : null}
          {subjects.map((subject) => (
            <Chip
              key={subject.id}
              label={subject.name}
              dotColor={subject.color}
              selected={selectedSubjectId === subject.id}
              onPress={() => {
                const next =
                  selectedSubjectId === subject.id ? undefined : subject.id;
                router.setParams({ subjectId: next });
              }}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        key={`cols-${assignmentColumns}`}
        data={filteredAssignments}
        keyExtractor={(item) => item.id}
        numColumns={assignmentColumns}
        columnWrapperStyle={
          assignmentColumns > 1 ? styles.columnGap : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={palette.heading}
          />
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
          filteredAssignments.length === 0 && styles.emptyContainer,
        ]}
        renderItem={({ item }) => (
          <View style={assignmentColumns > 1 ? styles.gridItem : undefined}>
            <AssignmentTile
              assignment={item}
              subject={subjectMap.get(item.subjectId)}
              now={now}
              showDescription
              onToggleComplete={() => handleToggleComplete(item.id)}
              onMenuPress={() => setMenuAssignment(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          assignments.length === 0 ? (
            <EmptyState
              icon="check-square"
              title="Nothing to do yet"
              hint="Add an assignment with a deadline to start tracking your tasks."
              actionLabel="Add Assignment"
              onAction={openAddSheet}
            />
          ) : (
            <EmptyState
              icon="search"
              title="No assignments match your search"
              hint="Try adjusting your search query or filter chips."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )
        }
      />

      <FloatingActionButton
        onPress={openAddSheet}
        accessibilityLabel="Add Assignment"
      />

      <AssignmentFormSheet
        visible={formVisible}
        initialAssignment={editingAssignment}
        subjects={subjects}
        defaultSubjectId={selectedSubjectId}
        onClose={() => setFormVisible(false)}
        onGoToSubjects={() => router.push('/(tabs)/subjects')}
        onSave={async (input) => {
          if (!user) return;
          if (editingAssignment) {
            await editAssignment(user.id, editingAssignment.id, input);
            showSnackbar({ message: 'Assignment updated' });
          } else {
            await addAssignment(user.id, input);
            showSnackbar({ message: 'Assignment added' });
          }
        }}
      />

      <ActionMenuModal
        visible={Boolean(menuAssignment)}
        title={menuAssignment?.title ?? ''}
        onClose={() => setMenuAssignment(null)}
        onEdit={() => {
          if (menuAssignment) {
            setEditingAssignment(menuAssignment);
            setFormVisible(true);
          }
        }}
        onDelete={() => {
          if (menuAssignment) setDeleteTarget(menuAssignment);
        }}
      />

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        title="Delete assignment?"
        message={`Remove "${deleteTarget?.title ?? ''}" from your tracker?`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  controls: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  mobileTopCol: {
    gap: spacing.md,
  },
  desktopTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  desktopSearchBox: {
    flex: 1.2,
  },
  desktopTabsBar: {
    flex: 1,
    minWidth: 320,
  },
  columnGap: {
    gap: spacing.md,
  },
  gridItem: {
    flex: 1,
  },
  chipRow: {
    gap: spacing.sm,
  },
  tabsBar: {
    flexDirection: 'row',
    borderRadius: radius.button,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  tabBtn: {
    minHeight: touchTarget.minSize - 4,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  listContent: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: spacing.sm,
    paddingBottom: 96,
    gap: spacing.md,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
