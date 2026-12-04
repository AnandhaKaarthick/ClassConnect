import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ActionMenuModal } from '../../src/components/ActionMenuModal';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { EmptyState } from '../../src/components/EmptyState';
import { FloatingActionButton } from '../../src/components/FloatingActionButton';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SubjectFormSheet } from '../../src/components/sheets/SubjectFormSheet';
import { SubjectCard } from '../../src/components/SubjectCard';
import { TextField } from '../../src/components/TextField';
import { useResponsive } from '../../src/hooks/useResponsive';
import { useSnackbar } from '../../src/hooks/useSnackbar';
import { useAssignmentStore } from '../../src/stores/useAssignmentStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useSubjectStore } from '../../src/stores/useSubjectStore';
import { useAppTheme } from '../../src/stores/useThemeStore';
import { spacing } from '../../src/theme';
import type { Subject } from '../../src/types';
import {
  filterSubjects,
  getPendingCountForSubject,
} from '../../src/utils/selectors';

export default function SubjectsScreen() {
  const router = useRouter();
  const { palette } = useAppTheme();
  const { subjectColumns, horizontalPadding, contentMaxWidth } = useResponsive();

  const user = useAuthStore((s) => s.user);
  const loadSampleData = useAuthStore((s) => s.loadSampleData);
  const subjects = useSubjectStore((s) => s.subjects);
  const addSubject = useSubjectStore((s) => s.addSubject);
  const editSubject = useSubjectStore((s) => s.editSubject);
  const deleteSubject = useSubjectStore((s) => s.deleteSubject);
  const assignments = useAssignmentStore((s) => s.assignments);
  const { showSnackbar } = useSnackbar();

  const [query, setQuery] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [menuSubject, setMenuSubject] = useState<Subject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);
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

  const filteredSubjects = useMemo(
    () => filterSubjects(subjects, query),
    [subjects, query]
  );

  const totalPending = useMemo(
    () => assignments.filter((a) => !a.isCompleted).length,
    [assignments]
  );

  const deleteAssignmentCount = useMemo(() => {
    if (!deleteTarget) return 0;
    return assignments.filter((a) => a.subjectId === deleteTarget.id).length;
  }, [assignments, deleteTarget]);

  const openAddSheet = () => {
    setEditingSubject(null);
    setFormVisible(true);
  };

  const openEditSheet = (subject: Subject) => {
    setEditingSubject(subject);
    setFormVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (!user || !deleteTarget) return;
    const targetId = deleteTarget.id;
    setDeleteTarget(null);
    await deleteSubject(user.id, targetId);
    showSnackbar({ message: 'Subject deleted' });
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <ScreenHeader
        title="My Subjects"
        subtitle={`${subjects.length} enrolled ${subjects.length === 1 ? 'course' : 'courses'}`}
        badgeLabel={`${totalPending} pending`}
      />

      <View
        style={[
          styles.searchWrap,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
        ]}
      >
        <TextField
          value={query}
          onChangeText={setQuery}
          placeholder="Search subjects, code, or instructor"
          leftIcon="search"
        />
      </View>

      <FlatList
        key={`cols-${subjectColumns}`}
        data={filteredSubjects}
        keyExtractor={(item) => item.id}
        numColumns={subjectColumns}
        columnWrapperStyle={subjectColumns > 1 ? styles.columnGap : undefined}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
          filteredSubjects.length === 0 && styles.emptyContainer,
        ]}
        renderItem={({ item }) => {
          const subjectTotal = assignments.filter(
            (a) => a.subjectId === item.id
          ).length;
          return (
            <View style={subjectColumns > 1 ? styles.gridItem : undefined}>
              <SubjectCard
                subject={item}
                pendingCount={getPendingCountForSubject(assignments, item.id)}
                totalCount={subjectTotal}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/assignments',
                    params: { subjectId: item.id },
                  })
                }
                onMenuPress={() => setMenuSubject(item)}
              />
            </View>
          );
        }}
        ListEmptyComponent={
          subjects.length === 0 ? (
            <EmptyState
              icon="book-open"
              title="No subjects yet"
              hint="Add your first subject to build your timetable"
              actionLabel="Add Subject"
              onAction={openAddSheet}
              secondaryActionLabel="Load Sample Data"
              onSecondaryAction={() => {
                handleLoadSampleData().catch(() => {});
              }}
            />
          ) : (
            <EmptyState
              icon="search"
              title="No matching subjects"
              hint="Try a different subject name, code, or teacher."
              actionLabel="Clear search"
              onAction={() => setQuery('')}
            />
          )
        }
      />

      <FloatingActionButton
        onPress={openAddSheet}
        accessibilityLabel="Add Subject"
      />

      <SubjectFormSheet
        visible={formVisible}
        initialSubject={editingSubject}
        existingSubjects={subjects}
        onClose={() => setFormVisible(false)}
        onSave={async (input) => {
          if (!user) return;
          if (editingSubject) {
            await editSubject(user.id, editingSubject.id, input);
            showSnackbar({ message: 'Subject updated' });
          } else {
            await addSubject(user.id, input);
            showSnackbar({ message: 'Subject added' });
          }
        }}
      />

      <ActionMenuModal
        visible={Boolean(menuSubject)}
        title={menuSubject?.name ?? ''}
        onClose={() => setMenuSubject(null)}
        onEdit={() => {
          if (menuSubject) openEditSheet(menuSubject);
        }}
        onDelete={() => {
          if (menuSubject) setDeleteTarget(menuSubject);
        }}
      />

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name ?? ''}?`}
        message={`Its ${deleteAssignmentCount} ${deleteAssignmentCount === 1 ? 'assignment' : 'assignments'} will also be deleted.`}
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
  searchWrap: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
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
  columnGap: {
    gap: spacing.md,
  },
  gridItem: {
    flex: 1,
  },
});
