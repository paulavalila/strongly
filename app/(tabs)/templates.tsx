import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, fontSize, spacing } from '../../src/constants/theme';
import { useTemplateStore, WorkoutTemplate } from '../../src/stores/templateStore';
import { useExerciseStore } from '../../src/stores/exerciseStore';
import { MuscleGroup } from '../../src/types';

const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Core', 'Full Body',
];

function NewExerciseModal({
  visible,
  onClose,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string, muscle: MuscleGroup) => void;
}) {
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup>('Chest');

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), muscle);
    setName('');
    setMuscle('Chest');
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <Pressable style={styles.modalOverlay} onPress={onClose}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>New Exercise</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Exercise name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <Text style={styles.modalLabel}>Muscle Group</Text>
            <View style={styles.muscleGrid}>
              {MUSCLE_GROUPS.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.muscleChip, muscle === g && styles.muscleChipActive]}
                  onPress={() => setMuscle(g)}
                >
                  <Text style={[styles.muscleChipText, muscle === g && styles.muscleChipTextActive]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.createBtn, !name.trim() && styles.createBtnDisabled]}
              onPress={handleCreate}
              disabled={!name.trim()}
            >
              <Text style={styles.createBtnText}>Create & Add</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function TemplateEditor({
  template,
  onBack,
}: {
  template: WorkoutTemplate;
  onBack: () => void;
}) {
  const { exercises, addExercise } = useExerciseStore();
  const { addExerciseToTemplate, removeExerciseFromTemplate } = useTemplateStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [search, setSearch] = useState('');

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter(Boolean);

  const available = exercises.filter(
    (e) =>
      !template.exerciseIds.includes(e.id) &&
      e.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleRemove = (exerciseId: string, name: string) => {
    Alert.alert('Remove Exercise', `Remove "${name}" from ${template.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeExerciseFromTemplate(template.id, exerciseId),
      },
    ]);
  };

  const handleCreateAndAdd = (name: string, muscle: MuscleGroup) => {
    const newId = addExercise(name, muscle);
    addExerciseToTemplate(template.id, newId);
    setShowNewModal(false);
    setShowAdd(false);
    setSearch('');
  };

  if (showAdd) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { setShowAdd(false); setSearch(''); }}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add to {template.name}</Text>
          <View style={{ width: 50 }} />
        </View>

        <View style={styles.searchRow}>
          <TextInput
            style={[styles.searchInput, { flex: 1 }]}
            placeholder="Search exercises..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            autoFocus
          />
          <TouchableOpacity style={styles.newBtn} onPress={() => setShowNewModal(true)}>
            <Text style={styles.newBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={available}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.exerciseRow}
              onPress={() => {
                addExerciseToTemplate(template.id, item.id);
                setShowAdd(false);
                setSearch('');
              }}
            >
              <Text style={styles.exerciseName}>{item.name}</Text>
              <Text style={styles.exerciseMuscle}>{item.muscleGroup}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No exercises found</Text>
              <TouchableOpacity style={styles.createFromEmptyBtn} onPress={() => setShowNewModal(true)}>
                <Text style={styles.createFromEmptyText}>Create "{search || 'new exercise'}"</Text>
              </TouchableOpacity>
            </View>
          }
        />

        <NewExerciseModal
          visible={showNewModal}
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateAndAdd}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{template.name}</Text>
        <View style={{ width: 50 }} />
      </View>

      <FlatList
        data={templateExercises}
        keyExtractor={(item) => item!.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <View style={styles.exerciseRow}>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseIndex}>{index + 1}</Text>
              <View>
                <Text style={styles.exerciseName}>{item!.name}</Text>
                <Text style={styles.exerciseMuscle}>{item!.muscleGroup}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => handleRemove(item!.id, item!.name)}>
              <Text style={styles.removeText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No exercises in this template</Text>
        }
        ListFooterComponent={
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAdd(true)}
          >
            <Text style={styles.addButtonText}>+ Add Exercise</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
}

export default function TemplatesScreen() {
  const { templates } = useTemplateStore();
  const [editing, setEditing] = useState<WorkoutTemplate | null>(null);

  // Re-read from store so edits are reflected
  const currentTemplate = editing
    ? templates.find((t) => t.id === editing.id) ?? null
    : null;

  if (currentTemplate) {
    return <TemplateEditor template={currentTemplate} onBack={() => setEditing(null)} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={templates}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.templateCard}
            onPress={() => setEditing(item)}
          >
            <Text style={styles.templateName}>{item.name}</Text>
            <Text style={styles.templateCount}>
              {item.exerciseIds.length} exercises
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  backText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.md,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  templateCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  templateName: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  templateCount: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 10,
    marginBottom: spacing.sm,
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
  },
  exerciseIndex: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    fontWeight: '700',
    width: 24,
  },
  exerciseName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  exerciseMuscle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  removeText: {
    color: colors.danger,
    fontSize: 18,
    padding: spacing.xs,
  },
  addButton: {
    backgroundColor: colors.surfaceLight,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addButtonText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  newBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 10,
  },
  newBtnText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  createFromEmptyBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 10,
  },
  createFromEmptyText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    paddingBottom: spacing.xl + 16,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  modalInput: {
    backgroundColor: colors.surfaceLight,
    color: colors.text,
    fontSize: fontSize.md,
    padding: spacing.md,
    borderRadius: 10,
    marginBottom: spacing.md,
  },
  modalLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.sm,
  },
  muscleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  muscleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  muscleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  muscleChipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  muscleChipTextActive: {
    color: colors.text,
    fontWeight: '600',
  },
  createBtn: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  createBtnDisabled: {
    opacity: 0.5,
  },
  createBtnText: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
