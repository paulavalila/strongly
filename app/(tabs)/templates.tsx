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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const insets = useSafeAreaInsets();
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
        <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
          <Text style={styles.screenWordmark}>STRONGLY</Text>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => { setShowAdd(false); setSearch(''); }}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add to {template.name}</Text>
            <View style={{ width: 50 }} />
          </View>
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
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.screenWordmark}>STRONGLY</Text>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={onBack}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{template.name}</Text>
          <View style={{ width: 50 }} />
        </View>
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
  const insets = useSafeAreaInsets();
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
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.screenWordmark}>STRONGLY</Text>
        <Text style={styles.screenTitle}>TEMPLATES</Text>
      </View>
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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  screenWordmark: {
    fontSize: fontSize.xs,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 4,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: fontSize.xl,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 2,
  },
  headerTitle: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  backText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.md,
    padding: spacing.sm,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  templateCard: {
    backgroundColor: colors.surface,
    borderRadius: 6,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  templateName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  templateCount: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 6,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
  },
  exerciseIndex: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '800',
    width: 24,
  },
  exerciseName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  exerciseMuscle: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginTop: 2,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  removeText: {
    color: colors.textMuted,
    fontSize: 18,
    padding: spacing.xs,
  },
  addButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    padding: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  addButtonText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.xl,
    letterSpacing: 1,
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
    borderRadius: 6,
  },
  newBtnText: {
    color: '#000000',
    fontSize: fontSize.sm,
    fontWeight: '900',
    letterSpacing: 1,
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
    borderRadius: 6,
  },
  createFromEmptyText: {
    color: '#000000',
    fontSize: fontSize.sm,
    fontWeight: '900',
    letterSpacing: 1,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: spacing.lg,
    paddingBottom: spacing.xl + 16,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  modalHandle: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  modalInput: {
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    padding: spacing.md,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  modalLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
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
    borderRadius: 4,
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
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  muscleChipTextActive: {
    color: '#000000',
    fontWeight: '900',
  },
  createBtn: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
  },
  createBtnDisabled: {
    opacity: 0.4,
  },
  createBtnText: {
    color: '#000000',
    fontSize: fontSize.md,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
