import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WorkoutTemplate {
  id: string;
  name: string;
  exerciseIds: string[];
}

const DEFAULT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'leg-day',
    name: 'Leg Day',
    exerciseIds: [
      'squat',
      'leg-press',
      'romanian-deadlift',
      'leg-curl',
      'leg-extension',
      'calf-raises',
      'lunges',
    ],
  },
  {
    id: 'back-chest',
    name: 'Back / Chest',
    exerciseIds: [
      'bench-press',
      'incline-bench-press',
      'dumbbell-flyes',
      'deadlift',
      'barbell-row',
      'lat-pulldown',
      'seated-cable-row',
      'cable-crossover',
    ],
  },
  {
    id: 'biceps-shoulders',
    name: 'Biceps / Shoulders',
    exerciseIds: [
      'overhead-press',
      'lateral-raises',
      'arnold-press',
      'face-pulls',
      'barbell-curl',
      'dumbbell-curl',
      'hammer-curl',
      'preacher-curl',
    ],
  },
];

interface TemplateStore {
  templates: WorkoutTemplate[];
  addExerciseToTemplate: (templateId: string, exerciseId: string) => void;
  removeExerciseFromTemplate: (templateId: string, exerciseId: string) => void;
  reorderExercises: (templateId: string, exerciseIds: string[]) => void;
}

export const useTemplateStore = create<TemplateStore>()(
  persist(
    (set) => ({
      templates: DEFAULT_TEMPLATES,

      addExerciseToTemplate: (templateId, exerciseId) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === templateId && !t.exerciseIds.includes(exerciseId)
              ? { ...t, exerciseIds: [...t.exerciseIds, exerciseId] }
              : t,
          ),
        }));
      },

      removeExerciseFromTemplate: (templateId, exerciseId) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === templateId
              ? { ...t, exerciseIds: t.exerciseIds.filter((id) => id !== exerciseId) }
              : t,
          ),
        }));
      },

      reorderExercises: (templateId, exerciseIds) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === templateId ? { ...t, exerciseIds } : t,
          ),
        }));
      },
    }),
    {
      name: 'strongly-templates',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
