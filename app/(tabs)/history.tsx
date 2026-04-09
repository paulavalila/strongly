import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Swipeable } from 'react-native-gesture-handler';
import { colors, fontSize, spacing } from '../../src/constants/theme';
import { useWorkoutStore } from '../../src/stores/workoutStore';
import { useExerciseStore } from '../../src/stores/exerciseStore';
import { Workout } from '../../src/types';

function WorkoutDetail({ workout, onBack }: { workout: Workout; onBack: () => void }) {
  const { getExercise } = useExerciseStore();

  return (
    <View style={styles.container}>
      <View style={styles.detailHeader}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.detailInfo}>
        <Text style={styles.detailTitle}>{workout.name}</Text>
        <Text style={styles.detailDate}>
          {new Date(workout.startedAt).toLocaleDateString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
        <Text style={styles.detailTime}>
          {new Date(workout.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {workout.completedAt &&
            ` – ${new Date(workout.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        </Text>
      </View>

      <FlatList
        data={workout.exercises}
        keyExtractor={(item) => item.exerciseId}
        contentContainerStyle={styles.detailList}
        renderItem={({ item }) => {
          const exercise = getExercise(item.exerciseId);
          const totalVolume = item.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
          return (
            <View style={styles.detailCard}>
              <View style={styles.detailCardHeader}>
                <Text style={styles.detailExName}>{exercise?.name ?? 'Unknown'}</Text>
                <Text style={styles.detailExMuscle}>{exercise?.muscleGroup}</Text>
              </View>
              {item.sets.map((s, i) => (
                <View key={i} style={styles.detailSetRow}>
                  <Text style={styles.detailSetIndex}>{i + 1}</Text>
                  <Text style={styles.detailSetText}>
                    {s.weight} lbs × {s.reps} reps
                  </Text>
                </View>
              ))}
              <Text style={styles.volumeText}>
                Volume: {totalVolume.toLocaleString()} lbs
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No exercises recorded</Text>
        }
      />
    </View>
  );
}

export default function HistoryScreen() {
  const { history, deleteWorkout } = useWorkoutStore();
  const { getExercise } = useExerciseStore();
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
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.historyList}
        renderItem={({ item }) => {
          const totalSets = item.exercises.reduce((sum, e) => sum + e.sets.length, 0);
          const exerciseNames = item.exercises
            .map((e) => getExercise(e.exerciseId)?.name ?? 'Unknown')
            .join(', ');

          const renderRightActions = () => (
            <TouchableOpacity
              style={styles.deleteAction}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.deleteActionText}>Delete</Text>
            </TouchableOpacity>
          );

          return (
            <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
              <TouchableOpacity
                style={styles.historyCard}
                onPress={() => setSelectedWorkout(item)}
              >
                <View style={styles.historyCardTop}>
                  <Text style={styles.historyName}>{item.name}</Text>
                  <Text style={styles.historyDate}>
                    {new Date(item.startedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                </View>
                <Text style={styles.historyExercises} numberOfLines={1}>
                  {exerciseNames || 'No exercises'}
                </Text>
                <Text style={styles.historySets}>
                  {item.exercises.length} exercise{item.exercises.length !== 1 ? 's' : ''} · {totalSets} set{totalSets !== 1 ? 's' : ''}
                </Text>
              </TouchableOpacity>
            </Swipeable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>📊 No Workouts Yet</Text>
            <Text style={styles.emptyText}>
              Complete a workout to see it here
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
  historyList: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  deleteAction: {
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  deleteActionText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  historyCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  historyDate: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  historyExercises: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  historySets: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 120,
  },
  emptyTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
  },
  // Detail styles
  detailHeader: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  detailInfo: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailTitle: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  detailDate: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    marginTop: 4,
  },
  detailTime: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  detailList: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  detailCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  detailCardHeader: {
    marginBottom: spacing.sm,
  },
  detailExName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  detailExMuscle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  detailSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailSetIndex: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    width: 24,
  },
  detailSetText: {
    color: colors.text,
    fontSize: fontSize.md,
  },
  volumeText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginTop: spacing.sm,
    textAlign: 'right',
  },
});
