import { Exercise } from '../types';

export const DEFAULT_EXERCISES: Exercise[] = [
  // Chest
  { id: 'bench-press', name: 'Bench Press', muscleGroup: 'Chest', isCustom: false },
  { id: 'incline-bench-press', name: 'Incline Bench Press', muscleGroup: 'Chest', isCustom: false },
  { id: 'dumbbell-flyes', name: 'Dumbbell Flyes', muscleGroup: 'Chest', isCustom: false },
  { id: 'push-ups', name: 'Push-ups', muscleGroup: 'Chest', isCustom: false },
  { id: 'cable-crossover', name: 'Cable Crossover', muscleGroup: 'Chest', isCustom: false },

  // Back
  { id: 'deadlift', name: 'Deadlift', muscleGroup: 'Back', isCustom: false },
  { id: 'barbell-row', name: 'Barbell Row', muscleGroup: 'Back', isCustom: false },
  { id: 'pull-ups', name: 'Pull-ups', muscleGroup: 'Back', isCustom: false },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', isCustom: false },
  { id: 'seated-cable-row', name: 'Seated Cable Row', muscleGroup: 'Back', isCustom: false },

  // Shoulders
  { id: 'overhead-press', name: 'Overhead Press', muscleGroup: 'Shoulders', isCustom: false },
  { id: 'lateral-raises', name: 'Lateral Raises', muscleGroup: 'Shoulders', isCustom: false },
  { id: 'front-raises', name: 'Front Raises', muscleGroup: 'Shoulders', isCustom: false },
  { id: 'face-pulls', name: 'Face Pulls', muscleGroup: 'Shoulders', isCustom: false },
  { id: 'arnold-press', name: 'Arnold Press', muscleGroup: 'Shoulders', isCustom: false },

  // Biceps
  { id: 'barbell-curl', name: 'Barbell Curl', muscleGroup: 'Biceps', isCustom: false },
  { id: 'dumbbell-curl', name: 'Dumbbell Curl', muscleGroup: 'Biceps', isCustom: false },
  { id: 'hammer-curl', name: 'Hammer Curl', muscleGroup: 'Biceps', isCustom: false },
  { id: 'preacher-curl', name: 'Preacher Curl', muscleGroup: 'Biceps', isCustom: false },

  // Triceps
  { id: 'tricep-pushdown', name: 'Tricep Pushdown', muscleGroup: 'Triceps', isCustom: false },
  { id: 'skull-crushers', name: 'Skull Crushers', muscleGroup: 'Triceps', isCustom: false },
  { id: 'overhead-tricep-ext', name: 'Overhead Tricep Extension', muscleGroup: 'Triceps', isCustom: false },
  { id: 'dips', name: 'Dips', muscleGroup: 'Triceps', isCustom: false },

  // Legs
  { id: 'squat', name: 'Squat', muscleGroup: 'Legs', isCustom: false },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'Legs', isCustom: false },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroup: 'Legs', isCustom: false },
  { id: 'leg-curl', name: 'Leg Curl', muscleGroup: 'Legs', isCustom: false },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'Legs', isCustom: false },
  { id: 'calf-raises', name: 'Calf Raises', muscleGroup: 'Legs', isCustom: false },
  { id: 'lunges', name: 'Lunges', muscleGroup: 'Legs', isCustom: false },

  // Core
  { id: 'plank', name: 'Plank', muscleGroup: 'Core', isCustom: false },
  { id: 'crunches', name: 'Crunches', muscleGroup: 'Core', isCustom: false },
  { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscleGroup: 'Core', isCustom: false },
  { id: 'russian-twist', name: 'Russian Twist', muscleGroup: 'Core', isCustom: false },

  // Full Body
  { id: 'clean-and-press', name: 'Clean and Press', muscleGroup: 'Full Body', isCustom: false },
  { id: 'burpees', name: 'Burpees', muscleGroup: 'Full Body', isCustom: false },
  { id: 'kettlebell-swing', name: 'Kettlebell Swing', muscleGroup: 'Full Body', isCustom: false },
];
