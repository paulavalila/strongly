import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Exercise, MuscleGroup } from '../types';
import { DEFAULT_EXERCISES } from '../constants/exercises';

interface ExerciseStore {
  exercises: Exercise[];
  addExercise: (name: string, muscleGroup?: MuscleGroup) => string;
  removeExercise: (id: string) => void;
  getExercise: (id: string) => Exercise | undefined;
}

export const useExerciseStore = create<ExerciseStore>()(
  persist(
    (set, get) => ({
      exercises: DEFAULT_EXERCISES,

      addExercise: (name, muscleGroup) => {
        const id = `custom-${Date.now()}`;
        const exercise: Exercise = { id, name: name.trim(), isCustom: true, ...(muscleGroup ? { muscleGroup } : {}) };
        set((state) => ({ exercises: [...state.exercises, exercise] }));
        return id;
      },

      removeExercise: (id) => {
        set((state) => ({
          exercises: state.exercises.filter((e) => e.id !== id),
        }));
      },

      getExercise: (id) => {
        return get().exercises.find((e) => e.id === id);
      },
    }),
    {
      name: 'strongly-exercises',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
