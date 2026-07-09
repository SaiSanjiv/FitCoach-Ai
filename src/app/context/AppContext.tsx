"use client"

import React, { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import { UserProfile, FoodEntry, WorkoutLog, WeightHistoryEntry, WorkoutPlan, Exercise } from '@/lib/types';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, limit } from 'firebase/firestore';
import { setDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

interface AppContextType {
  profile: UserProfile | null;
  currentStreak: number;
  foodEntries: FoodEntry[];
  todayFoodEntries: FoodEntry[];
  workoutLogs: WorkoutLog[];
  workoutPlans: WorkoutPlan[];
  weightHistory: WeightHistoryEntry[];
  isLoading: boolean;
  setProfile: (profile: UserProfile) => void;
  addFoodEntry: (entry: Omit<FoodEntry, 'id' | 'timestamp'>) => void;
  deleteFoodEntry: (entryId: string) => void;
  addWorkoutLog: (log: Omit<WorkoutLog, 'id'>) => void;
  addWorkoutPlan: (plan: Omit<WorkoutPlan, 'id' | 'userId'>) => void;
  updateWorkoutPlan: (planId: string, plan: Partial<WorkoutPlan>) => void;
  deleteWorkoutPlan: (planId: string) => void;
  addWeightEntry: (weight: number) => void;
  addWater: (liters: number) => void;
  resetApp: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [dayStart, setDayStart] = useState(() => new Date().setHours(0, 0, 0, 0));

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().setHours(0, 0, 0, 0);
      if (now !== dayStart) {
        setDayStart(now);
      }
    }, 1000 * 60);
    return () => clearInterval(timer);
  }, [dayStart]);

  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const foodEntriesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'food_entries');
  }, [firestore, user]);

  const workoutLogsRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'workout_logs');
  }, [firestore, user]);

  const workoutPlansRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'workout_plans');
  }, [firestore, user]);

  const weightHistoryRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'weight_history');
  }, [firestore, user]);

  const weightHistoryQuery = useMemoFirebase(() => {
    if (!weightHistoryRef) return null;
    return query(weightHistoryRef, orderBy('timestamp', 'desc'), limit(30));
  }, [weightHistoryRef]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc<UserProfile>(userRef);
  const { data: foodEntriesData, isLoading: isFoodLoading } = useCollection<FoodEntry>(foodEntriesRef);
  const { data: workoutLogsData, isLoading: isWorkoutLoading } = useCollection<WorkoutLog>(workoutLogsRef);
  const { data: workoutPlansData, isLoading: isPlansLoading } = useCollection<WorkoutPlan>(workoutPlansRef);
  const { data: weightHistoryData, isLoading: isWeightLoading } = useCollection<WeightHistoryEntry>(weightHistoryQuery);

  const isLoading = isAuthLoading || isProfileLoading || isFoodLoading || isWorkoutLoading || isPlansLoading || isWeightLoading;

  const todayFoodEntries = useMemo(() => {
    return (foodEntriesData || []).filter(e => e.timestamp >= dayStart);
  }, [foodEntriesData, dayStart]);

  useEffect(() => {
    const applyTheme = () => {
      const theme = profileData?.theme || 'auto';
      const root = window.document.documentElement;
      let finalTheme: 'light' | 'dark' = 'dark';
      if (theme === 'auto') {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        finalTheme = systemPrefersDark ? 'dark' : 'light';
      } else {
        finalTheme = theme as 'light' | 'dark';
      }
      root.classList.remove('light', 'dark');
      root.classList.add(finalTheme);
    };
    applyTheme();
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => { if (profileData?.theme === 'auto') applyTheme(); };
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [profileData?.theme]);

  useEffect(() => {
    if (profileData && profileData.lastActivityDate) {
      const todayStr = new Date().toISOString().split('T')[0];
      if (profileData.lastActivityDate !== todayStr && profileData.todayWaterLiters !== 0) {
        if (userRef) setDocumentNonBlocking(userRef, { todayWaterLiters: 0 }, { merge: true });
      }
    }
  }, [dayStart, profileData, userRef]);

  const currentStreak = useMemo(() => {
    if (!profileData) return 0;
    const lastActivity = profileData.lastActivityDate;
    if (!lastActivity) return 0;
    const today = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().split('T')[0];
    if (lastActivity === today || lastActivity === yesterday) return profileData.workoutConsistencyStreak || 0;
    return 0;
  }, [profileData]);

  const updateStreak = useCallback((currentProfile: UserProfile) => {
    if (!userRef) return;
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    let newStreak = currentProfile.workoutConsistencyStreak || 0;
    const lastActivity = currentProfile.lastActivityDate;
    if (lastActivity === todayStr) return; 
    if (lastActivity === yesterdayStr) newStreak += 1;
    else newStreak = 1;
    setDocumentNonBlocking(userRef, { workoutConsistencyStreak: newStreak, lastActivityDate: todayStr }, { merge: true });
    if ([3, 7, 30].includes(newStreak)) toast({ title: "Milestone Reached! 🏆", description: `Amazing consistency! You've reached a ${newStreak} day streak.` });
  }, [userRef, toast]);

  const setProfile = (profile: UserProfile) => {
    if (!userRef) return;
    setDocumentNonBlocking(userRef, { ...profile, id: user?.uid, lastLoginAt: new Date().toISOString(), workoutConsistencyStreak: profile.workoutConsistencyStreak || 0, theme: profile.theme || 'auto' }, { merge: true });
  };

  const addFoodEntry = (entry: Omit<FoodEntry, 'id' | 'timestamp'>) => {
    if (!foodEntriesRef || !profileData) return;
    addDocumentNonBlocking(foodEntriesRef, { ...entry, timestamp: Date.now() });
    updateStreak(profileData);
  };

  const deleteFoodEntry = (entryId: string) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'food_entries', entryId);
    deleteDocumentNonBlocking(docRef);
  };

  const addWorkoutLog = (log: Omit<WorkoutLog, 'id'>) => {
    if (!workoutLogsRef || !profileData) return;
    addDocumentNonBlocking(workoutLogsRef, { ...log, timestamp: Date.now() });
    if (workoutLogsData?.length === 0) toast({ title: "First Workout Logged! 🏋️‍♂️", description: "Welcome to your journey! Your first session is in the books." });
    updateStreak(profileData);
  };

  const addWorkoutPlan = (plan: Omit<WorkoutPlan, 'id' | 'userId'>) => {
    if (!workoutPlansRef || !user) return;
    addDocumentNonBlocking(workoutPlansRef, { ...plan, userId: user.uid });
  };

  const updateWorkoutPlan = (planId: string, plan: Partial<WorkoutPlan>) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'workout_plans', planId);
    updateDocumentNonBlocking(docRef, plan);
  };

  const deleteWorkoutPlan = (planId: string) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'workout_plans', planId);
    deleteDocumentNonBlocking(docRef);
  };

  const addWeightEntry = (weight: number) => {
    if (!weightHistoryRef || !userRef || !profileData) return;
    const date = new Date().toISOString().split('T')[0];
    addDocumentNonBlocking(weightHistoryRef, { date, weight, timestamp: Date.now() });
    setDocumentNonBlocking(userRef, { weight }, { merge: true });
    updateStreak(profileData);
  };

  const addWater = (liters: number) => {
    if (!userRef || !profileData) return;
    const current = profileData.todayWaterLiters || 0;
    setDocumentNonBlocking(userRef, { todayWaterLiters: current + liters }, { merge: true });
    updateStreak(profileData);
  };

  const resetApp = () => {
    if (!userRef) return;
    setDocumentNonBlocking(userRef, { workoutConsistencyStreak: 0, lastActivityDate: "" }, { merge: true });
  };

  const value = useMemo(() => ({
    profile: profileData,
    currentStreak,
    foodEntries: foodEntriesData || [],
    todayFoodEntries,
    workoutLogs: workoutLogsData || [],
    workoutPlans: workoutPlansData || [],
    weightHistory: weightHistoryData || [],
    isLoading,
    setProfile,
    addFoodEntry,
    deleteFoodEntry,
    addWorkoutLog,
    addWorkoutPlan,
    updateWorkoutPlan,
    deleteWorkoutPlan,
    addWeightEntry,
    addWater,
    resetApp,
  }), [profileData, currentStreak, foodEntriesData, todayFoodEntries, workoutLogsData, workoutPlansData, weightHistoryData, isLoading]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
