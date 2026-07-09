export type FitnessGoal = 'fat_loss' | 'lean_bulk' | 'muscle_gain' | 'maintain_weight';
export type ActivityLevel = 'sedentary' | 'moderate' | 'active';
export type WorkoutExperience = 'beginner' | 'intermediate' | 'advanced';
export type AppTheme = 'auto' | 'light' | 'dark';

export interface UserProfile {
  id?: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  height: number; // in cm
  weight: number; // in kg
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
  workoutExperience: WorkoutExperience;
  lastLoginAt?: string;
  workoutConsistencyStreak: number;
  lastActivityDate?: string; // YYYY-MM-DD
  lastAdjustmentDate?: string; // ISO timestamp of last auto calorie adjustment
  useManualCalories?: boolean;
  manualCalorieTarget?: number;
  useManualMacros?: boolean;
  manualMacroTargets?: {
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
    sugar?: number;
    sodium?: number;
    cholesterol?: number;
  };
  targets: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
    sugar: number;
    sodium: number;
    cholesterol: number;
  };
  todayWaterLiters?: number;
  waterTargetLiters?: number;
  theme?: AppTheme;
}

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  cholesterol: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  timestamp: number;
}

export interface Exercise {
  id?: string;
  name: string;
  sets: number;
  reps: string;
  weight: number;
  targetMuscle?: string;
  videoUrl?: string;
  rpe?: number;
}

export interface WorkoutPlan {
  id: string;
  title: string;
  exercises: Exercise[];
  userId: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  title: string;
  exercises: Exercise[];
  timestamp: number;
}

export interface WeightHistoryEntry {
  id: string;
  date: string;
  weight: number;
  timestamp: number;
}

export interface AppState {
  profile: UserProfile | null;
  foodEntries: FoodEntry[];
  workoutLogs: WorkoutLog[];
  weightHistory: WeightHistoryEntry[];
}
