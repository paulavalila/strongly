import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { colors, fontSize, spacing } from '../../src/constants/theme';
import { useWorkoutStore } from '../../src/stores/workoutStore';
import { useExerciseStore } from '../../src/stores/exerciseStore';
import { Workout } from '../../src/types';
import { useTranslation } from '../../src/i18n';

function WorkoutDetail({ workout, onBack }: { workout: Workout; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { getExercise } = useExerciseStore();
  const { editWorkout } = useWorkoutStore();
  const t = useTranslation();
  const router = useRouter();

  const handleEdit = () => {
    editWorkout(workout);
    router.back();
  };

  const startTime = new Date(workout.startedAt);
  const durationMs = workout.completedAt
    ? new Date(workout.completedAt).getTime() - startTime.getTime()
    : null;
  const durationStr = durationMs
    ? durationMs >= 3600000
      ? `${Math.floor(durationMs / 3600000)}h ${Math.floor((durationMs % 3600000) / 60000)}m`
      : `${Math.floor(durationMs / 60000)}m`
    : null;

  return (
    <View style={styles.container}>
      <View style={[styles.detailHeader, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.screenWordmark}>{t.appName}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
          <TouchableOpacity onPress={handleEdit}>
            <Text style={styles.editText}>✎ Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onBack}>
            <Text style={styles.backText}>{t.backToHistory}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.detailInfo}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={styles.detailTitle}>{workout.name}</Text>
            <Text style={styles.detailDate}>
              {new Date(workout.startedAt).toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          <View style={styles.detailInfoMeta}>
            <Text style={styles.detailInfoMetaText}>
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            {durationStr && (
              <>
                <Text style={styles.detailInfoMetaDot}>·</Text>
                <Text style={styles.detailInfoMetaText}>{durationStr}</Text>
              </>
            )}
          </View>
        </View>
      </View>

      <FlatList
        data={workout.exercises}
        keyExtractor={(item) => item.exerciseId}
        contentContainerStyle={styles.detailList}
        renderItem={({ item }) => {
          const exercise = getExercise(item.exerciseId);
          return (
            <View style={styles.detailCard}>
              <View style={styles.detailCardHeader}>
                <Text style={styles.detailExName}>{t.exerciseNames[exercise?.id ?? ''] ?? exercise?.name ?? t.noExercises2}</Text>
                <Text style={styles.detailExMuscle}>{t.muscleGroupNames[exercise?.muscleGroup ?? ''] ?? exercise?.muscleGroup}</Text>
              </View>
              {item.sets.map((s, i) => (
                <View key={i} style={styles.detailSetRow}>
                  <Text style={styles.detailSetIndex}>{i + 1}</Text>
                  <Text style={styles.detailSetText}>
                    {s.weight} {t.weightUnit} × {s.reps} {t.repsUnit}
                  </Text>
                </View>
              ))}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t.noExercisesRecorded}</Text>
        }
      />
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { history, deleteWorkout } = useWorkoutStore();
  const { getExercise } = useExerciseStore();
  const t = useTranslation();
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);

  if (selectedWorkout) {
    return (
      <WorkoutDetail
        workout={selectedWorkout}
        onBack={() => setSelectedWorkout(null)}
      />
    );
  }

  const handleDelete = (id: string) => deleteWorkout(id);

  return (
    <View style={styles.container}>
      <View style={[styles.screenHeader, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.screenWordmark}>{t.appName}</Text>
        <Text style={styles.screenTitle}>{t.history}</Text>
      </View>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.historyList}
        renderItem={({ item }) => {
          const totalSets = item.exercises.reduce((sum, e) => sum + e.sets.length, 0);
          const exerciseNames = item.exercises
            .map((e) => {
              const ex = getExercise(e.exerciseId);
              return ex ? (t.exerciseNames[ex.id] ?? ex.name) : t.noExercises2;
            })
            .join(', ');

          const startTime = new Date(item.startedAt);
          const durationMs = item.completedAt
            ? new Date(item.completedAt).getTime() - startTime.getTime()
            : null;
          const durationStr = durationMs
            ? durationMs >= 3600000
              ? `${Math.floor(durationMs / 3600000)}h ${Math.floor((durationMs % 3600000) / 60000)}m`
              : `${Math.floor(durationMs / 60000)}m`
            : null;

          const renderRightActions = () => (
            <TouchableOpacity
              style={styles.deleteAction}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.deleteActionText}>{t.deleteAction}</Text>
            </TouchableOpacity>
          );

          return (
            <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
              <TouchableOpacity
                style={styles.historyCard}
                onPress={() => setSelectedWorkout(item)}
              >
                <View style={styles.historyCardTop}>
                  <View>
                    <Text style={styles.historyName}>{item.name}</Text>
                    <Text style={styles.historyDate}>
                      {startTime.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                    <View style={styles.historyCardMeta}>
                      <Text style={styles.historyCardMetaText}>
                        {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                      {durationStr && (
                        <>
                          <Text style={styles.historyCardMetaDot}>·</Text>
                          <Text style={styles.historyCardMetaText}>{durationStr}</Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>
                <Text style={styles.historyExercises} numberOfLines={1}>
                  {exerciseNames || t.noExercises2}
                </Text>
                <Text style={styles.historySets}>
                  {t.exercises(item.exercises.length)} · {t.sets(totalSets)}
                </Text>
              </TouchableOpacity>
            </Swipeable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>{t.noWorkoutsTitle}</Text>
            <Text style={styles.emptyText}>
              {t.noWorkoutsMsg}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
  historyList: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: 6,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  deleteAction: {
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 6,
    marginBottom: spacing.sm,
  },
  deleteActionText: {
    color: colors.text,
    fontSize: fontSize.xs,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  historyCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  historyName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyDate: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  historyCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 4,
  },
  historyCardMetaText: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  historyCardMetaDot: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  historyExercises: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 4,
  },
  historyMetaText: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  historyMetaDot: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  historySets: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 120,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.sm,
    letterSpacing: 1,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  // Detail view
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  editText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
  },
  detailInfo: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  detailTitle: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailDate: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  detailInfoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  detailInfoMetaText: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  detailInfoMetaDot: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  detailList: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  detailCard: {
    backgroundColor: colors.surface,
    borderRadius: 6,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  detailCardHeader: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailExName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailExMuscle: {
    color: colors.primary,
    fontSize: fontSize.xs,
    marginTop: 2,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  detailSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailSetIndex: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '800',
    width: 24,
  },
  detailSetText: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  volumeText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '700',
    padding: spacing.md,
    textAlign: 'right',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
