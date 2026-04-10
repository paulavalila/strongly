import { useState, useEffect, useRef, useCallback } from 'react';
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
  ScrollView,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize, spacing } from '../../src/constants/theme';
import { useTemplateStore, WorkoutTemplate } from '../../src/stores/templateStore';
import { useExerciseStore } from '../../src/stores/exerciseStore';
import { MuscleGroup } from '../../src/types';
import { useTranslation } from '../../src/i18n';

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
  const t = useTranslation();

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
            <Text style={styles.modalTitle}>{t.newExerciseTitle}</Text>

            <TextInput
              style={styles.modalInput}
              placeholder={t.exerciseNamePlaceholder}
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <Text style={styles.modalLabel}>{t.muscleGroup}</Text>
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
              <Text style={styles.createBtnText}>{t.createAndAdd}</Text>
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
  onDeleteTemplate,
}: {
  template: WorkoutTemplate;
  onBack: () => void;
  onDeleteTemplate: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { exercises, addExercise } = useExerciseStore();
  const { addExerciseToTemplate, removeExerciseFromTemplate, reorderExercises } = useTemplateStore();
  const t = useTranslation();
  const [inputName, setInputName] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup>('Chest');
  const inputRef = useRef<TextInput>(null);

  type ExerciseItem = NonNullable<ReturnType<typeof exercises.find>>;

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is ExerciseItem => !!e);

  const handleAdd = () => {
    const name = inputName.trim();
    if (!name) return;
    const newId = addExercise(name, selectedMuscle);
    addExerciseToTemplate(template.id, newId);
    setInputName('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleRemove = (exerciseId: string, name: string) => {
    Alert.alert(t.removeExerciseTitle, t.removeExerciseFromTemplate(t.exerciseNames[exerciseId] ?? name, t.templateNames[template.id] ?? template.name), [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.remove,
        style: 'destructive',
        onPress: () => removeExerciseFromTemplate(template.id, exerciseId),
      },
    ]);
  };

  const handleDeleteSplit = () => {
    const displayName = t.templateNames[template.id] ?? template.name;
    Alert.alert(t.deleteSplit, t.deleteSplitMsg(displayName), [
      { text: t.cancel, style: 'cancel' },
      { text: t.remove, style: 'destructive', onPress: onDeleteTemplate },
    ]);
  };

  // renderItem removed (draggable) — using FlatList renderItem below


  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={onBack}>
              <Text style={styles.backText}>{t.back}</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t.templateNames[template.id] ?? template.name}</Text>
            <TouchableOpacity onPress={handleDeleteSplit}>
              <Text style={styles.deleteSplitText}>{t.deleteSplit}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={templateExercises}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <View style={styles.exerciseRow}>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseIndex}>{index + 1}</Text>
                <View>
                  <Text style={styles.exerciseName}>{t.exerciseNames[item.id] ?? item.name}</Text>
                  <Text style={styles.exerciseMuscle}>{t.muscleGroupNames[item.muscleGroup ?? ''] ?? item.muscleGroup}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => handleRemove(item.id, item.name)}>
                <Text style={styles.removeText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>{t.noExercisesInTemplate}</Text>
          }
          ListFooterComponent={
            <View style={styles.addSection}>
              <View style={styles.addRow}>
                <TextInput
                  ref={inputRef}
                  style={styles.addInput}
                  placeholder={t.exerciseNamePlaceholder}
                  placeholderTextColor={colors.textMuted}
                  value={inputName}
                  onChangeText={setInputName}
                  onSubmitEditing={handleAdd}
                  returnKeyType="done"
                  autoCapitalize="words"
                />
                <TouchableOpacity
                  style={[styles.addPlusBtn, !inputName.trim() && styles.addPlusBtnDisabled]}
                  onPress={handleAdd}
                  disabled={!inputName.trim()}
                >
                  <Text style={styles.addPlusBtnText}>+</Text>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
                keyboardShouldPersistTaps="handled"
              >
                {MUSCLE_GROUPS.map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.chip, selectedMuscle === g && styles.chipActive]}
                    onPress={() => setSelectedMuscle(g)}
                  >
                    <Text style={[styles.chipText, selectedMuscle === g && styles.chipTextActive]}>
                      {t.muscleGroupNames[g] ?? g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          }
        />
      </KeyboardAvoidingView>
  );
}

export default function TemplatesScreen() {
  const insets = useSafeAreaInsets();
  const { templates, addTemplate, deleteTemplate, pendingEditId, setPendingEditId } = useTemplateStore();
  const t = useTranslation();
  const [editing, setEditing] = useState<WorkoutTemplate | null>(null);
  const [showNewSplit, setShowNewSplit] = useState(false);
  const [splitName, setSplitName] = useState('');

  useEffect(() => {
    if (pendingEditId) {
      const tmpl = templates.find((t) => t.id === pendingEditId);
      if (tmpl) setEditing(tmpl);
      setPendingEditId(null);
    }
  }, [pendingEditId]);

  const currentTemplate = editing
    ? templates.find((tmpl) => tmpl.id === editing.id) ?? null
    : null;

  if (currentTemplate) {
    return (
      <TemplateEditor
        template={currentTemplate}
        onBack={() => setEditing(null)}
        onDeleteTemplate={() => {
          deleteTemplate(currentTemplate.id);
          setEditing(null);
        }}
      />
    );
  }

  const handleCreateSplit = () => {
    if (!splitName.trim()) return;
    addTemplate(splitName.trim());
    setSplitName('');
    setShowNewSplit(false);
  };

  const handleDeleteSplit = (item: WorkoutTemplate) => {
    const displayName = t.templateNames[item.id] ?? item.name;
    Alert.alert(t.deleteSplit, t.deleteSplitMsg(displayName), [
      { text: t.cancel, style: 'cancel' },
      { text: t.remove, style: 'destructive', onPress: () => deleteTemplate(item.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.screenTitle}>{t.templates}</Text>
      </View>

      <FlatList
        data={templates}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.templateCard}
            onPress={() => setEditing(item)}
            onLongPress={() => handleDeleteSplit(item)}
          >
            <View>
              <Text style={styles.templateName}>{item.name}</Text>
              <Text style={styles.templateCount}>{t.exercises(item.exerciseIds.length)}</Text>
            </View>
            <Text style={styles.templateChevron}>›</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t.noTemplates}</Text>
            <Text style={styles.emptySubText}>{t.noTemplatesMsg}</Text>
          </View>
        }
        ListFooterComponent={
          <TouchableOpacity style={styles.newSplitBtn} onPress={() => setShowNewSplit(true)}>
            <Text style={styles.newSplitBtnText}>{t.newSplit}</Text>
          </TouchableOpacity>
        }
      />

      <Modal visible={showNewSplit} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <Pressable style={styles.modalOverlay} onPress={() => setShowNewSplit(false)}>
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>{t.newSplitTitle}</Text>
              <TextInput
                style={styles.modalInput}
                placeholder={t.splitNamePlaceholder}
                placeholderTextColor={colors.textMuted}
                value={splitName}
                onChangeText={setSplitName}
                onSubmitEditing={handleCreateSplit}
                autoFocus
              />
              <TouchableOpacity
                style={[styles.createBtn, !splitName.trim() && styles.createBtnDisabled]}
                onPress={handleCreateSplit}
                disabled={!splitName.trim()}
              >
                <Text style={styles.createBtnText}>{t.createAndAdd}</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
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
  deleteSplitText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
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
  templateChevron: {
    color: colors.textMuted,
    fontSize: 24,
    fontWeight: '300',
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
  exerciseRowDragging: {
    opacity: 0.9,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  dragHandle: {
    paddingRight: spacing.sm,
  },
  dragHandleText: {
    color: colors.textMuted,
    fontSize: 16,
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
  addSection: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  addInput: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    padding: spacing.sm,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addPlusBtn: {
    backgroundColor: colors.primary,
    width: 44,
    height: 44,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPlusBtnDisabled: {
    opacity: 0.35,
  },
  addPlusBtnText: {
    color: '#000000',
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 28,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  chipTextActive: {
    color: '#000000',
    fontWeight: '900',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.xl,
    letterSpacing: 1,
  },
  emptySubText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    textAlign: 'center',
    marginTop: spacing.xs,
    letterSpacing: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  newSplitBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    padding: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  newSplitBtnText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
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
