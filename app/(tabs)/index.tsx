import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Animated,
  Modal,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { colors, fontSize, spacing } from '../../src/constants/theme';
import { useWorkoutStore } from '../../src/stores/workoutStore';
import { useExerciseStore } from '../../src/stores/exerciseStore';
import { WorkoutSet } from '../../src/types';
import { useTranslation } from '../../src/i18n';
import { useSettingsStore } from '../../src/stores/settingsStore';

function SetRow({
  set,
  index,
  onRemove,
}: {
  set: WorkoutSet;
  index: number;
  onRemove: () => void;
}) {
  const swipeableRef = useRef<Swipeable>(null);
  const t = useTranslation();

  const renderRightActions = (_progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.5],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        style={styles.swipeDelete}
        onPress={() => {
          swipeableRef.current?.close();
          onRemove();
        }}
      >
        <Animated.Text style={[styles.swipeDeleteText, { transform: [{ scale }] }]}>
          {t.deleteAction}
        </Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <View style={styles.setRow}>
        <Text style={styles.setIndex}>{index + 1}</Text>
        <Text style={styles.setText}>
          {set.weight} {t.weightUnit} × {set.reps} {t.repsUnit}
        </Text>
      </View>
    </Swipeable>
  );
}

function ExerciseCard({ exerciseId, previousSets, onSaveRequest }: { exerciseId: string; previousSets?: WorkoutSet[]; onSaveRequest?: (save: () => void) => void }) {
  const { getExercise } = useExerciseStore();
  const { addSet, removeSet, removeExerciseFromWorkout, activeWorkout } =
    useWorkoutStore();
  const t = useTranslation();
  // start with no quick-entry rows; user can add rows with the "+ Add row" button
  const [inputRows, setInputRows] = useState<{ weight: string; reps: string }[]>(() =>
    Array.from({ length: 3 }, () => ({ weight: '', reps: '' })),
  );

  const exercise = getExercise(exerciseId);
  const workoutExercise = activeWorkout?.exercises.find(
    (e) => e.exerciseId === exerciseId,
  );

  const handleAddSetAt = (index: number) => {
    // Just for triggering keyboard dismiss, no action needed
  };

  const addInputRow = () => setInputRows((prev) => [...prev, { weight: '', reps: '' }]);

  const saveSets = () => {
    inputRows.forEach((row) => {
      const w = parseFloat(row.weight);
      const r = parseInt(row.reps, 10);
      if (!isNaN(w) && !isNaN(r) && w > 0 && r > 0) {
        addSet(exerciseId, { weight: w, reps: r });
      }
    });
  };

  useEffect(() => {
    if (onSaveRequest) {
      onSaveRequest(saveSets);
    }
  }, [inputRows, onSaveRequest]);

  const handleRemoveExercise = () => {
    Alert.alert(t.removeExerciseTitle, t.removeExerciseMsg(exercise?.name ?? ''), [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.remove,
        style: 'destructive',
        onPress: () => removeExerciseFromWorkout(exerciseId),
      },
    ]);
  };

  return (
    <View style={styles.exerciseCard}>
      <View style={styles.exerciseCardHeader}>
        <View>
          <Text style={styles.exerciseCardName}>{t.exerciseNames[exercise?.id ?? ''] ?? exercise?.name ?? t.noExercises2}</Text>
          <Text style={styles.exerciseCardMuscle}>{t.muscleGroupNames[exercise?.muscleGroup ?? ''] ?? exercise?.muscleGroup}</Text>
        </View>
        <TouchableOpacity onPress={handleRemoveExercise}>
          <Text style={styles.removeExerciseText}>✕</Text>
        </TouchableOpacity>
      </View>

      {workoutExercise?.sets
        .filter((s) => !(s.weight === 0 && s.reps === 0))
        .map((s, i) => (
          <SetRow
            key={i}
            set={s}
            index={i}
            onRemove={() => removeSet(exerciseId, i)}
          />
        ))}

      {/* Three input rows for quick entry */}
      {inputRows.map((row, idx) => (
        <View key={idx}>
          <View style={styles.addSetRow}>
            <TextInput
              style={styles.setInput}
              placeholder={t.lbsPlaceholder}
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              returnKeyType="next"
              value={row.weight}
              onChangeText={(v) => setInputRows((prev) => prev.map((r, i) => (i === idx ? { ...r, weight: v.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1') } : r)))}
            />
            <Text style={styles.setInputSeparator}>×</Text>
            <TextInput
              style={styles.setInput}
              placeholder={t.repsPlaceholder}
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              returnKeyType="done"
              value={row.reps}
              onChangeText={(v) => setInputRows((prev) => prev.map((r, i) => (i === idx ? { ...r, reps: v.replace(/[^0-9]/g, '') } : r)))}
              onSubmitEditing={() => handleAddSetAt(idx)}
            />
          </View>
          {previousSets && previousSets[idx] && (
            <View style={styles.previousSetRow}>
              <Text style={styles.previousSetText}>
                Last: {previousSets[idx].weight} {t.weightUnit} × {previousSets[idx].reps} {t.repsUnit}
              </Text>
            </View>
          )}
        </View>
      ))}

      <TouchableOpacity style={[styles.addSetBtn, { alignSelf: 'flex-start', marginLeft: 16, marginTop: 8 }]} onPress={addInputRow}>
        <Text style={styles.addSetBtnText}>{t.addRow}</Text>
      </TouchableOpacity>
    </View>
  );
}

function ExercisePicker({ onSelect }: { onSelect: (id: string) => void }) {
  const { exercises, addExercise } = useExerciseStore();
  const { activeWorkout } = useWorkoutStore();
  const { addExerciseToTemplate } = useTemplateStore();
  const t = useTranslation();
  const [search, setSearch] = useState('');
  const [newExerciseName, setNewExerciseName] = useState('');

  const alreadyAdded = new Set(activeWorkout?.exercises.map((e) => e.exerciseId));
  const filtered = exercises.filter(
    (e) =>
      !alreadyAdded.has(e.id) &&
      (t.exerciseNames[e.id] ?? e.name).toLowerCase().includes(search.toLowerCase()),
  );

  const handleSelect = (id: string) => {
    onSelect(id); // parent will add to workout
    if (activeWorkout?.templateId) {
      Alert.alert(t.saveExerciseTitle, t.saveExerciseMsg, [
        { text: t.cancel, style: 'cancel' },
        { text: t.saveOnce, onPress: () => {} },
        { text: t.saveToProgram, onPress: () => addExerciseToTemplate(activeWorkout.templateId!, id) },
      ]);
    }
  };

  const handleCreateAndSelect = (name: string) => {
    const safeName = name.trim() || 'New Exercise';
    const newId = addExercise(safeName);
    onSelect(newId);
    setSearch('');
    setNewExerciseName('');
    if (activeWorkout?.templateId) {
      Alert.alert(t.saveExerciseTitle, t.saveExerciseMsg, [
        { text: t.cancel, style: 'cancel' },
        { text: t.saveOnce, onPress: () => {} },
        { text: t.saveToProgram, onPress: () => addExerciseToTemplate(activeWorkout.templateId!, newId) },
      ]);
    }
  };

  const exactMatch = search.trim() !== '' && exercises.some((e) => (t.exerciseNames[e.id] ?? e.name).toLowerCase() === search.trim().toLowerCase());

  return (
    <View style={styles.pickerContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TextInput
          style={[styles.pickerSearch, { flex: 1 }]}
          placeholder={t.searchExercises}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          autoFocus
        />
        {!exactMatch && search.trim() !== '' && (
          <TouchableOpacity style={[styles.newBtn, { marginLeft: 8 }]} onPress={() => handleCreateAndSelect(search)}>
            <Text style={styles.newBtnText}>{t.createAndAdd}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Quick add field: allows typing a name and adding directly */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginTop: 8 }}>
        <TextInput
          style={[styles.pickerSearch, { flex: 1 }]}
          placeholder={t.exerciseNamePlaceholder}
          placeholderTextColor={colors.textMuted}
          value={newExerciseName}
          onChangeText={setNewExerciseName}
        />
        <TouchableOpacity style={[styles.newBtn, { marginLeft: 8 }]} onPress={() => handleCreateAndSelect(newExerciseName)}>
          <Text style={styles.newBtnText}>{t.createAndAdd}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        style={styles.pickerList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.pickerRow}
            onPress={() => handleSelect(item.id)}
          >
            <Text style={styles.pickerName}>{t.exerciseNames[item.id] ?? item.name}</Text>
            <Text style={styles.pickerMuscle}>{t.muscleGroupNames[item.muscleGroup ?? ''] ?? item.muscleGroup}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t.noExercises}</Text>
        }
      />
    </View>
  );
}

import { useTemplateStore } from '../../src/stores/templateStore';

function getNextTemplateId(history: { name: string }[], templates: { id: string; name: string }[]): string {
  if (templates.length === 0) return '';
  for (const workout of history) {
    const idx = templates.findIndex((t) => t.name === workout.name);
    if (idx !== -1) {
      return templates[(idx + 1) % templates.length].id;
    }
  }
  return templates[0].id;
}

export default function WorkoutScreen() {
  const insets = useSafeAreaInsets();
  const { activeWorkout, history, startWorkoutFromTemplate, finishWorkout, cancelWorkout, addExerciseToWorkout, getPreviousWorkoutSets } =
    useWorkoutStore();
  const { templates, setPendingEditId, addExerciseToTemplate } = useTemplateStore();
  const t = useTranslation();
  const { language, setLanguage } = useSettingsStore();
  const router = useRouter();
  const [showOtherTemplates, setShowOtherTemplates] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showInlineAdd, setShowInlineAdd] = useState(false);
  const [quickAddName, setQuickAddName] = useState('');
  const { addExercise } = useExerciseStore();
  const saveFunctionsRef = useRef<Map<string, () => void>>(new Map());

  const handleQuickAdd = () => {
    const name = quickAddName.trim();
    if (!name) return;
    const newId = addExercise(name);
    addExerciseToWorkout(newId);
    setQuickAddName('');
    setShowInlineAdd(false);
    if (activeWorkout?.templateId) {
      Alert.alert(t.saveExerciseTitle, t.saveExerciseMsg, [
        { text: t.cancel, style: 'cancel' },
        { text: t.saveOnce, onPress: () => {} },
        { text: t.saveToProgram, onPress: () => addExerciseToTemplate(activeWorkout.templateId!, newId) },
      ]);
    }
  };

  if (!activeWorkout) {
    const nextId = getNextTemplateId(history, templates);
    const nextTemplate = templates.find((t) => t.id === nextId);
    const otherTemplates = templates.filter((t) => t.id !== nextId);

    const handleStart = (templateId: string) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) return;
      startWorkoutFromTemplate(template.id, template.name, template.exerciseIds);
      setShowOtherTemplates(false);
    };

    return (
      <View style={styles.emptyContainer}>
        <Modal visible={showSettings} transparent animationType="slide">
          <Pressable style={styles.settingsOverlay} onPress={() => setShowSettings(false)}>
            <Pressable style={[styles.settingsSheet, { paddingBottom: insets.bottom + spacing.lg }]}>
              <View style={styles.settingsHandle} />
              <Text style={styles.settingsTitle}>{t.language}</Text>
              {([
                { code: null, label: t.systemDefault },
                { code: 'en', label: t.english },
                { code: 'fi', label: t.finnish },
              ] as { code: 'en' | 'fi' | null; label: string }[]).map((opt) => (
                <TouchableOpacity
                  key={String(opt.code)}
                  style={[styles.settingsOption, language === opt.code && styles.settingsOptionActive]}
                  onPress={() => { setLanguage(opt.code); setShowSettings(false); }}
                >
                  <Text style={[styles.settingsOptionText, language === opt.code && styles.settingsOptionTextActive]}>
                    {opt.label}
                  </Text>
                  {language === opt.code && <Text style={styles.settingsCheck}>✓</Text>}
                </TouchableOpacity>
              ))}
            </Pressable>
          </Pressable>
        </Modal>

        <View style={[styles.wordmarkArea, { paddingTop: insets.top }]}>
          <Text style={styles.wordmark}>{t.appName}</Text>
          <TouchableOpacity style={styles.settingsBtn} onPress={() => setShowSettings(true)}>
            <Text style={styles.settingsBtnText}>⚙</Text>
          </TouchableOpacity>
        </View>

        {!nextTemplate ? (
          <View style={styles.idleContent}>
            <Text style={styles.subtitle}>{t.noTemplates}</Text>
            <Text style={styles.nextWorkoutCount}>{t.noTemplatesMsg}</Text>
            <TouchableOpacity style={styles.startButton} onPress={() => router.push('/(tabs)/templates')}>
              <Text style={styles.startButtonText}>{t.newSplit}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.idleContent}>
            <Text style={styles.subtitle}>{t.todayIs}</Text>
            <TouchableOpacity onPress={() => {
              setPendingEditId(nextTemplate.id);
              router.push('/(tabs)/templates');
            }}>
              <Text style={styles.nextWorkoutName}>{nextTemplate.name}</Text>
            </TouchableOpacity>
            <Text style={styles.nextWorkoutCount}>
              {t.exercises(nextTemplate.exerciseIds.length)}
            </Text>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => handleStart(nextId)}
            >
              <Text style={styles.startButtonText}>{t.startWorkout}</Text>
            </TouchableOpacity>

            {!showOtherTemplates ? (
              otherTemplates.length > 0 && (
                <TouchableOpacity
                  style={styles.switchLink}
                  onPress={() => setShowOtherTemplates(true)}
                >
                  <Text style={styles.switchLinkText}>{t.switchWorkout}</Text>
                </TouchableOpacity>
              )
            ) : (
              <View style={styles.otherTemplates}>
                <TouchableOpacity
                  style={styles.switchLink}
                  onPress={() => setShowOtherTemplates(false)}
                >
                  <Text style={styles.switchLinkText}>{t.back}</Text>
                </TouchableOpacity>
                {otherTemplates.map((template) => (
                  <TouchableOpacity
                    key={template.id}
                    style={styles.otherTemplateCard}
                    onPress={() => handleStart(template.id)}
                  >
                    <Text style={styles.otherTemplateName}>{template.name}</Text>
                    <Text style={styles.otherTemplateCount}>
                      {t.exercises(template.exerciseIds.length)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}
      </View>
    );
  }


  const handleFinish = () => {
    // Save all input rows
    saveFunctionsRef.current.forEach((saveFn) => saveFn());
    
    const hasData = activeWorkout.exercises.some((e) => e.sets.length > 0);
    if (!hasData) {
      Alert.alert(t.emptyWorkoutTitle, t.emptyWorkoutMsg);
      return;
    }
    Alert.alert(t.finishWorkoutTitle, t.finishWorkoutMsg, [
      { text: t.cancel, style: 'cancel' },
      { text: t.finish, onPress: finishWorkout },
    ]);
  };

  const handleCancel = () => {
    Alert.alert(t.cancelWorkoutTitle, t.cancelWorkoutMsg, [
      { text: t.keepGoing, style: 'cancel' },
      { text: t.discard, style: 'destructive', onPress: cancelWorkout },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.workoutHeader, { paddingTop: insets.top + spacing.sm }]}>
        <View>
          <Text style={styles.workoutTitle}>{activeWorkout.name}</Text>
          <Text style={styles.workoutTime}>
            {t.started(new Date(activeWorkout.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}
          </Text>
        </View>
      </View>

      <FlatList
        data={activeWorkout.exercises}
        keyExtractor={(item) => item.exerciseId}
        contentContainerStyle={[styles.exerciseList, showInlineAdd && { paddingBottom: 310 }]}
        renderItem={({ item }) => (
          <ExerciseCard
            exerciseId={item.exerciseId}
            previousSets={activeWorkout.templateId ? getPreviousWorkoutSets(activeWorkout.templateId, item.exerciseId) : undefined}
            onSaveRequest={(saveFn) => saveFunctionsRef.current.set(item.exerciseId, saveFn)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {t.tapToAdd}
          </Text>
        }
        ListFooterComponent={
          <View style={styles.footerButtons}>
            {!showInlineAdd ? (
              <TouchableOpacity
                style={styles.addExerciseBtn}
                onPress={() => setShowInlineAdd(true)}
              >
                <Text style={styles.addExerciseBtnText}>{t.addExercise}</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: '100%' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TextInput
                    style={[styles.pickerSearch, { flex: 1 }]}
                    placeholder={t.exerciseNamePlaceholder}
                    placeholderTextColor={colors.textMuted}
                    value={quickAddName}
                    onChangeText={setQuickAddName}
                    autoFocus
                  />
                  <TouchableOpacity style={[styles.newBtn, { marginLeft: 8 }]} onPress={handleQuickAdd}>
                    <Text style={styles.newBtnText}>{t.createAndAdd}</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={{ marginTop: 8 }} onPress={() => { setShowInlineAdd(false); setQuickAddName(''); }}>
                  <Text style={styles.pickerCancel}>{t.cancel}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        }
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelBtnText}>{t.cancel}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
          <Text style={styles.finishBtnText}>{t.finishWorkout}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  // ── Idle / start screen
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  wordmarkArea: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  settingsBtn: {
    paddingBottom: 4,
  },
  settingsBtnText: {
    fontSize: 22,
    color: colors.textMuted,
  },
  // Settings modal
  settingsOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  settingsSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  settingsHandle: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  settingsTitle: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: spacing.md,
  },
  settingsOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingsOptionActive: {},
  settingsOptionText: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  settingsOptionTextActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  settingsCheck: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  wordmark: {
    fontSize: fontSize.xxl,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 6,
  },
  wordmarkSmall: {
    fontSize: fontSize.xs,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 4,
    marginBottom: 2,
  },
  idleContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    paddingTop: 0,
  },
  subtitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  nextWorkoutName: {
    fontSize: fontSize.xxl,
    fontWeight: '900',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
    lineHeight: 48,
  },
  nextWorkoutCount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    letterSpacing: 1,
  },
  startButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md + 4,
    borderRadius: 6,
    marginBottom: spacing.lg,
    width: '100%',
    alignItems: 'center',
  },
  startButtonText: {
    color: '#000000',
    fontSize: fontSize.lg,
    fontWeight: '900',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  switchLink: {
    paddingVertical: spacing.sm,
  },
  switchLinkText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    letterSpacing: 1,
  },
  otherTemplates: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  otherTemplateCard: {
    backgroundColor: colors.surface,
    borderRadius: 6,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  otherTemplateName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  otherTemplateCount: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  // ── Active workout
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  workoutTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  workoutTime: {
    color: colors.primary,
    fontSize: fontSize.xs,
    marginTop: 2,
    letterSpacing: 1,
    fontWeight: '600',
  },
  exerciseList: {
    padding: spacing.md,
    paddingBottom: 110,
  },
  exerciseCard: {
    backgroundColor: colors.surface,
    borderRadius: 6,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  exerciseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exerciseCardName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  exerciseCardMuscle: {
    color: colors.primary,
    fontSize: fontSize.xs,
    marginTop: 2,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  removeExerciseText: {
    color: colors.textMuted,
    fontSize: 18,
    padding: spacing.xs,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  setIndex: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '800',
    width: 24,
  },
  setText: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    flex: 1,
  },
  swipeDelete: {
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
  },
  swipeDeleteText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
  },
  addSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.surfaceLight,
  },
  previousSetRow: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background,
  },
  previousSetText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  setInput: {
    flex: 1,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    padding: spacing.sm,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
  },
  setInputSeparator: {
    color: colors.textSecondary,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  addSetBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 4,
  },
  addSetBtnText: {
    color: '#000000',
    fontSize: fontSize.sm,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footerButtons: {
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  addExerciseBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 6,
    width: '100%',
    alignItems: 'center',
  },
  addExerciseBtnText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  cancelBtn: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  finishBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
  },
  finishBtnText: {
    color: '#000000',
    fontSize: fontSize.md,
    fontWeight: '900',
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
  // ── Exercise picker
  pickerContainer: {
    flex: 1,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  pickerTitle: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  pickerCancel: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  pickerSearch: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.md,
    padding: spacing.md,
    margin: spacing.md,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerList: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 6,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  pickerMuscle: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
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
});
