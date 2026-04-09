import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Workout, WorkoutExercise, WorkoutSet } from '../types';

interface WorkoutStore {
  activeWorkout: Workout | null;
  isEditing: boolean;
  history: Workout[];

  startWorkout: (name?: string) => void;
  startWorkoutFromTemplate: (templateId: string, name: string, exerciseIds: string[]) => void;
  editWorkout: (workout: Workout) => void;
  cancelWorkout: () => void;
  finishWorkout: () => void;

  addExerciseToWorkout: (exerciseId: string) => void;
  removeExerciseFromWorkout: (exerciseId: string) => void;

  addSet: (exerciseId: string, set: WorkoutSet) => void;
  replaceExerciseSets: (exerciseId: string, sets: WorkoutSet[]) => void;
  updateSet: (exerciseId: string, setIndex: number, set: WorkoutSet) => void;
  removeSet: (exerciseId: string, setIndex: number) => void;

  deleteWorkout: (id: string) => void;
  getPreviousWorkoutSets: (templateId: string, exerciseId: string) => WorkoutSet[];
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      activeWorkout: null,
      isEditing: false,
      history: [],

      startWorkout: (name) => {
        const workout: Workout = {
          id: `w-${Date.now()}`,
          name: name || `Workout`,
          startedAt: new Date().toISOString(),
          completedAt: null,
          exercises: [],
        };
        set({ activeWorkout: workout, isEditing: false });
      },

      startWorkoutFromTemplate: (templateId, name, exerciseIds) => {
        const workout: Workout = {
          id: `w-${Date.now()}`,
          templateId,
          name,
          startedAt: new Date().toISOString(),
          completedAt: null,
          exercises: exerciseIds.map((id) => ({ exerciseId: id, sets: [] })),
        };
        set({ activeWorkout: workout, isEditing: false });
      },

      editWorkout: (workout) => {
        set({ activeWorkout: workout, isEditing: true });
      },

      cancelWorkout: () => {
        set({ activeWorkout: null, isEditing: false });
      },

      finishWorkout: () => {
        const { activeWorkout, history, isEditing } = get();
        if (!activeWorkout) return;
        const completed: Workout = {
          ...activeWorkout,
          completedAt: new Date().toISOString(),
        };
        if (isEditing) {
          set({
            activeWorkout: null,
            isEditing: false,
            history: history.map((w) => (w.id === completed.id ? completed : w)),
          });
        } else {
          set({
            activeWorkout: null,
            isEditing: false,
            history: [completed, ...history],
          });
        }
      },

      addExerciseToWorkout: (exerciseId) => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;
        if (activeWorkout.exercises.some((e) => e.exerciseId === exerciseId)) return;
        const entry: WorkoutExercise = { exerciseId, sets: [] };
        set({
          activeWorkout: {
            ...activeWorkout,
            exercises: [...activeWorkout.exercises, entry],
          },
        });
      },

      removeExerciseFromWorkout: (exerciseId) => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;
        set({
          activeWorkout: {
            ...activeWorkout,
            exercises: activeWorkout.exercises.filter((e) => e.exerciseId !== exerciseId),
          },
        });
      },

      addSet: (exerciseId, newSet) => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;
        set({
          activeWorkout: {
            ...activeWorkout,
            exercises: activeWorkout.exercises.map((e) =>
              e.exerciseId === exerciseId
                ? { ...e, sets: [...e.sets, newSet] }
                : e,
            ),
          },
        });
      },

      replaceExerciseSets: (exerciseId, sets) => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;
        set({
          activeWorkout: {
            ...activeWorkout,
            exercises: activeWorkout.exercises.map((e) =>
              e.exerciseId === exerciseId ? { ...e, sets } : e,
            ),
          },
        });
      },

      updateSet: (exerciseId, setIndex, updatedSet) => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;
        set({
          activeWorkout: {
            ...activeWorkout,
            exercises: activeWorkout.exercises.map((e) =>
              e.exerciseId === exerciseId
                ? {
                    ...e,
                    sets: e.sets.map((s, i) => (i === setIndex ? updatedSet : s)),
                  }
                : e,
            ),
          },
        });
      },

      removeSet: (exerciseId, setIndex) => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;
        set({
          activeWorkout: {
            ...activeWorkout,
            exercises: activeWorkout.exercises.map((e) =>
              e.exerciseId === exerciseId
                ? { ...e, sets: e.sets.filter((_, i) => i !== setIndex) }
                : e,
            ),
          },
        });
      },

      deleteWorkout: (id) => {
        set((state) => ({
          history: state.history.filter((w) => w.id !== id),
        }));
      },

      getPreviousWorkoutSets: (templateId, exerciseId) => {
        const { history } = get();
        const previousWorkouts = history.filter((w) => w.templateId === templateId);
        if (previousWorkouts.length === 0) return [];
        const mostRecent = previousWorkouts[0];
        const exercise = mostRecent.exercises.find((e) => e.exerciseId === exerciseId);
        return exercise?.sets ?? [];
      },
    }),
    {
      name: 'strongly-workouts',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
