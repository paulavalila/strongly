import { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Animated,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { colors, fontSize, spacing } from '../../src/constants/theme';
import { useWorkoutStore } from '../../src/stores/workoutStore';
import { useExerciseStore } from '../../src/stores/exerciseStore';
import { WorkoutSet } from '../../src/types';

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
          Delete
        </Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <View style={styles.setRow}>
        <Text style={styles.setIndex}>{index + 1}</Text>
        <Text style={styles.setText}>
          {set.weight} lbs × {set.reps} reps
        </Text>
      </View>
    </Swipeable>
  );
}

function ExerciseCard({ exerciseId }: { exerciseId: string }) {
  const { getExercise } = useExerciseStore();
  const { addSet, removeSet, removeExerciseFromWorkout, activeWorkout } =
    useWorkoutStore();
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const exercise = getExercise(exerciseId);
  const workoutExercise = activeWorkout?.exercises.find(
    (e) => e.exerciseId === exerciseId,
  );

  const handleAddSet = () => {
    const w = parseFloat(weight);
    const r = parseInt(reps, 10);
    if (isNaN(w) || isNaN(r) || w < 0 || r <= 0) return;
    addSet(exerciseId, { weight: w, reps: r });
    setWeight(weight);
    setReps(reps);
  };

  const handleRemoveExercise = () => {
    Alert.alert('Remove Exercise', `Remove ${exercise?.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeExerciseFromWorkout(exerciseId),
      },
    ]);
  };

  return (
    <View style={styles.exerciseCard}>
      <View style={styles.exerciseCardHeader}>
        <View>
          <Text style={styles.exerciseCardName}>{exercise?.name ?? 'Unknown'}</Text>
          <Text style={styles.exerciseCardMuscle}>{exercise?.muscleGroup}</Text>
        </View>
        <TouchableOpacity onPress={handleRemoveExercise}>
          <Text style={styles.removeExerciseText}>✕</Text>
        </TouchableOpacity>
      </View>

      {workoutExercise?.sets.map((s, i) => (
        <SetRow
          key={i}
          set={s}
          index={i}
          onRemove={() => removeSet(exerciseId, i)}
        />
      ))}

      <View style={styles.addSetRow}>
        <TextInput
          style={styles.setInput}
          placeholder="lbs"
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          value={weight}
          onChangeText={setWeight}
        />
        <TextInput
          style={styles.setInput}
          placeholder="reps"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          value={reps}
          onChangeText={setReps}
        />
        <TouchableOpacity style={styles.addSetBtn} onPress={handleAddSet}>
          <Text style={styles.addSetBtnText}>+ Set</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ExercisePicker({ onSelect }: { onSelect: (id: string) => void }) {
  const { exercises } = useExerciseStore();
  const { activeWorkout } = useWorkoutStore();
  const [search, setSearch] = useState('');

  const alreadyAdded = new Set(activeWorkout?.exercises.map((e) => e.exerciseId));
  const filtered = exercises.filter(
    (e) =>
      !alreadyAdded.has(e.id) &&
      e.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View style={styles.pickerContainer}>
      <TextInput
        style={styles.pickerSearch}
        placeholder="Search exercises to add..."
        placeholderTextColor={colors.textMuted}
        value={search}
        onChangeText={setSearch}
        autoFocus
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        style={styles.pickerList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.pickerRow}
            onPress={() => onSelect(item.id)}
          >
            <Text style={styles.pickerName}>{item.name}</Text>
            <Text style={styles.pickerMuscle}>{item.muscleGroup}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No exercises available</Text>
        }
      />
    </View>
  );
}

import { useTemplateStore } from '../../src/stores/templateStore';

const TEMPLATE_ORDER = ['leg-day', 'back-chest', 'biceps-shoulders'];

function getNextTemplateId(history: { name: string }[], templates: { id: string; name: string }[]): string {
  // Find the last completed workout that matches a template
  for (const workout of history) {
    const matched = templates.find((t) => t.name === workout.name);
    if (matched) {
      const idx = TEMPLATE_ORDER.indexOf(matched.id);
      if (idx !== -1) {
        return TEMPLATE_ORDER[(idx + 1) % TEMPLATE_ORDER.length];
      }
    }
  }
  return TEMPLATE_ORDER[0];
}

export default function WorkoutScreen() {
  const { activeWorkout, history, startWorkoutFromTemplate, finishWorkout, cancelWorkout, addExerciseToWorkout } =
    useWorkoutStore();
  const { templates } = useTemplateStore();
  const [showPicker, setShowPicker] = useState(false);
  const [showOtherTemplates, setShowOtherTemplates] = useState(false);

  if (!activeWorkout) {
    const nextId = getNextTemplateId(history, templates);
    const nextTemplate = templates.find((t) => t.id === nextId)!;
    const otherTemplates = templates.filter((t) => t.id !== nextId);

    const handleStart = (templateId: string) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) return;
      startWorkoutFromTemplate(template.name, template.exerciseIds);
      setShowOtherTemplates(false);
    };

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.title}>💪 Strongly</Text>
        <Text style={styles.subtitle}>Today is</Text>
        <Text style={styles.nextWorkoutName}>{nextTemplate.name}</Text>
        <Text style={styles.nextWorkoutCount}>
          {nextTemplate.exerciseIds.length} exercises
        </Text>

        <TouchableOpacity
          style={styles.startButton}
          onPress={() => handleStart(nextId)}
        >
          <Text style={styles.startButtonText}>Start Workout</Text>
        </TouchableOpacity>

        {!showOtherTemplates ? (
          <TouchableOpacity
            style={styles.switchLink}
            onPress={() => setShowOtherTemplates(true)}
          >
            <Text style={styles.switchLinkText}>Switch to a different workout</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.otherTemplates}>
            {otherTemplates.map((template) => (
              <TouchableOpacity
                key={template.id}
                style={styles.otherTemplateCard}
                onPress={() => handleStart(template.id)}
              >
                <Text style={styles.otherTemplateName}>{template.name}</Text>
                <Text style={styles.otherTemplateCount}>
                  {template.exerciseIds.length} exercises
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  }

  if (showPicker) {
    return (
      <View style={styles.container}>
        <View style={styles.pickerHeader}>
          <Text style={styles.pickerTitle}>Add Exercise</Text>
          <TouchableOpacity onPress={() => setShowPicker(false)}>
            <Text style={styles.pickerCancel}>Done</Text>
          </TouchableOpacity>
        </View>
        <ExercisePicker
          onSelect={(id) => {
            addExerciseToWorkout(id);
            setShowPicker(false);
          }}
        />
      </View>
    );
  }

  const handleFinish = () => {
    const hasData = activeWorkout.exercises.some((e) => e.sets.length > 0);
    if (!hasData) {
      Alert.alert('Empty Workout', 'Add at least one set before finishing.');
      return;
    }
    Alert.alert('Finish Workout', 'Save this workout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Finish', onPress: finishWorkout },
    ]);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Workout', 'Discard this workout?', [
      { text: 'Keep Going', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: cancelWorkout },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.workoutHeader}>
        <View>
          <Text style={styles.workoutTitle}>{activeWorkout.name}</Text>
          <Text style={styles.workoutTime}>
            Started {new Date(activeWorkout.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>

      <FlatList
        data={activeWorkout.exercises}
        keyExtractor={(item) => item.exerciseId}
        contentContainerStyle={styles.exerciseList}
        renderItem={({ item }) => <ExerciseCard exerciseId={item.exerciseId} />}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Tap "Add Exercise" to get started
          </Text>
        }
        ListFooterComponent={
          <View style={styles.footerButtons}>
            <TouchableOpacity
              style={styles.addExerciseBtn}
              onPress={() => setShowPicker(true)}
            >
              <Text style={styles.addExerciseBtnText}>+ Add Exercise</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
          <Text style={styles.finishBtnText}>Finish Workout</Text>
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
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  nextWorkoutName: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  nextWorkoutCount: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  startButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.lg,
  },
  startButtonText: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  switchLink: {
    paddingVertical: spacing.sm,
  },
  switchLinkText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
  },
  otherTemplates: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  otherTemplateCard: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  otherTemplateName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  otherTemplateCount: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  workoutTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  workoutTime: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  exerciseList: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  exerciseCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  exerciseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  exerciseCardName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  exerciseCardMuscle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  removeExerciseText: {
    color: colors.danger,
    fontSize: 18,
    padding: spacing.xs,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  setIndex: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    width: 24,
  },
  setText: {
    color: colors.text,
    fontSize: fontSize.md,
    flex: 1,
  },
  swipeDelete: {
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 0,
  },
  swipeDeleteText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  addSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  setInput: {
    flex: 1,
    backgroundColor: colors.surfaceLight,
    color: colors.text,
    fontSize: fontSize.md,
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
  },
  addSetBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  addSetBtnText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  footerButtons: {
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  addExerciseBtn: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addExerciseBtnText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  finishBtn: {
    flex: 2,
    backgroundColor: colors.success,
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  finishBtnText: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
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
  },
  pickerTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  pickerCancel: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  pickerSearch: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.md,
    padding: spacing.md,
    margin: spacing.md,
    borderRadius: 10,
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
    borderRadius: 10,
    marginBottom: spacing.sm,
  },
  pickerName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  pickerMuscle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
});
