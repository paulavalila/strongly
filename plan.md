# Strongly – Gym Rep & Weight Tracker

## Tech Stack
- Expo 54 (managed workflow), React Native, TypeScript
- Expo Router for navigation
- Zustand + AsyncStorage persist middleware for state & persistence
- Plain StyleSheet, dark theme throughout

## Data Model
- **Exercise**: id, name, muscleGroup
- **Workout**: id, name, startedAt, completedAt
- **WorkoutExercise**: exerciseId, sets: { reps, weight }[]

## Phases (each leaves the app runnable)

### Phase 1 – Project scaffolding & navigation shell
- Install deps: expo-router, zustand, @react-native-async-storage/async-storage, react-native-safe-area-context, react-native-screens, expo-linking, expo-constants
- Convert to Expo Router file-based routing (app/ directory)
- Bottom tab layout with 3 tabs: Workout, Exercises, History
- Dark theme constants + global styles
- Verify: app boots on iOS Simulator with 3 tabs

### Phase 2 – Zustand stores + exercise library
- Create exercise store with seed data (common gym exercises)
- Exercise list screen with search/filter
- Add-custom-exercise modal
- Verify: browse & add exercises

### Phase 3 – Active workout flow
- Workout store: start, add exercise, log sets, finish
- "Start Workout" → active workout screen
- Add exercises from library, log sets (reps + weight) per exercise
- Finish workout → saves to history
- Verify: complete a full workout flow

### Phase 4 – Workout history
- History screen: list of past workouts sorted by date
- Workout detail screen: exercises + sets logged
- Verify: past workouts visible with correct data

### Phase 5 – Polish
- Empty states, input validation, swipe-to-delete sets
- App naming (Strongly in app.json)
