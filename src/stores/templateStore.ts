import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WorkoutTemplate {
  id: string;
  name: string;
  exerciseIds: string[];
}

const DEFAULT_TEMPLATES: WorkoutTemplate[] = [];

interface TemplateStore {
  templates: WorkoutTemplate[];
  pendingEditId: string | null;
  setPendingEditId: (id: string | null) => void;
  addTemplate: (name: string) => void;
  deleteTemplate: (id: string) => void;
  addExerciseToTemplate: (templateId: string, exerciseId: string) => void;
  removeExerciseFromTemplate: (templateId: string, exerciseId: string) => void;
  reorderExercises: (templateId: string, exerciseIds: string[]) => void;
}

export const useTemplateStore = create<TemplateStore>()(
  persist(
    (set) => ({
      templates: DEFAULT_TEMPLATES,
      pendingEditId: null,
      setPendingEditId: (id) => set({ pendingEditId: id }),

      addTemplate: (name) => {
        const id = `template-${Date.now()}`;
        set((state) => ({
          templates: [...state.templates, { id, name: name.trim(), exerciseIds: [] }],
        }));
      },

      deleteTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        }));
      },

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
