"use client"

import React, { useMemo, useState, useEffect } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Flame, 
  Settings, 
  TrendingUp, 
  Activity, 
  LogOut, 
  Sparkles, 
  Loader2, 
  RefreshCw, 
  Trophy, 
  Star,
  Target,
  Droplets,
  Plus,
  Minus,
  PieChart,
  User,
  Monitor,
  Moon,
  Sun
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { calculateBMR, calculateTDEE, getRecommendedCalories, calculateMacrosFromCalories } from '@/lib/calculations';
import { useToast } from '@/hooks/use-toast';
import { intelligentDietSuggestions } from '@/ai/flows/intelligent-diet-suggestions';
import { WeeklySummary } from './WeeklySummary';
import { cn } from '@/lib/utils';
import { FitnessGoal, AppTheme } from '@/lib/types';

export function Dashboard() {
  const { profile, currentStreak, todayFoodEntries, workoutLogs, setProfile, addWater } = useApp();
  const auth = useAuth();
  const { toast } = useToast();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({
    fitnessGoal: 'maintain_weight' as FitnessGoal,
    useManualCalories: false,
    manualCalorieTarget: 2000,
    useManualMacros: false,
    manualProtein: 150,
    manualCarbs: 200,
    manualFats: 60,
    manualFiber: 25,
    manualSugar: 50,
    manualSodium: 2300,
    theme: 'auto' as AppTheme,
  });

  const [coachSuggestions, setCoachSuggestions] = useState<string[]>([]);
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setSettings({
        fitnessGoal: profile.fitnessGoal || 'maintain_weight',
        useManualCalories: profile.useManualCalories || false,
        manualCalorieTarget: profile.manualCalorieTarget || profile.targets?.calories || 2000,
        useManualMacros: profile.useManualMacros || false,
        manualProtein: profile.manualMacroTargets?.protein || profile.targets?.protein || 150,
        manualCarbs: profile.manualMacroTargets?.carbs || profile.targets?.carbs || 200,
        manualFats: profile.manualMacroTargets?.fats || profile.targets?.fats || 60,
        manualFiber: profile.manualMacroTargets?.fiber || profile.targets?.fiber || 25,
        manualSugar: profile.manualMacroTargets?.sugar || profile.targets?.sugar || 50,
        manualSodium: profile.manualMacroTargets?.sodium || profile.targets?.sodium || 2300,
        theme: profile.theme || 'auto',
      });
    }
  }, [profile, isSettingsOpen]);

  const totals = useMemo(() => {
    return todayFoodEntries.reduce((acc, curr) => ({
      calories: acc.calories + curr.calories,
      protein: acc.protein + curr.protein,
      carbs: acc.carbs + curr.carbs,
      fat: acc.fat + (curr.fat || 0),
      fiber: acc.fiber + (curr.fiber || 0),
      sugar: acc.sugar + (curr.sugar || 0),
      sodium: acc.sodium + (curr.sodium || 0),
      cholesterol: acc.cholesterol + (curr.cholesterol || 0),
    }), { 
      calories: 0, 
      protein: 0, 
      carbs: 0, 
      fat: 0, 
      fiber: 0, 
      sugar: 0, 
      sodium: 0,
      cholesterol: 0
    });
  }, [todayFoodEntries]);

  const fetchCoachInsights = async () => {
    if (!profile || isCoachLoading) return;
    setIsCoachLoading(true);
    try {
      const workoutToday = workoutLogs.some(log => {
        const todayStr = new Date().toLocaleDateString();
        return log.date === todayStr;
      });

      const result = await intelligentDietSuggestions({
        dailyCaloriesTarget: profile.targets.calories,
        proteinTargetGrams: profile.targets.protein,
        carbsTargetGrams: profile.targets.carbs,
        fatTargetGrams: profile.targets.fats,
        caloriesConsumed: totals.calories,
        proteinConsumedGrams: totals.protein,
        carbsConsumedGrams: totals.carbs,
        fatConsumedGrams: totals.fat,
        fitnessGoal: profile.fitnessGoal,
        workoutToday,
        currentWeightKg: profile.weight,
      });
      setCoachSuggestions(result.suggestions);
    } catch (error) {
      console.error("Coach fetch failed:", error);
    } finally {
      setIsCoachLoading(false);
    }
  };

  useEffect(() => {
    if (profile && coachSuggestions.length === 0) {
      fetchCoachInsights();
    }
  }, [profile]);

  if (!profile) return null;

  const calProgress = Math.min((totals.calories / profile.targets.calories) * 100, 100);
  const proteinProgress = Math.min((totals.protein / profile.targets.protein) * 100, 100);
  const carbProgress = Math.min((totals.carbs / profile.targets.carbs) * 100, 100);
  const fatProgress = Math.min((totals.fat / profile.targets.fats) * 100, 100);

  const waterTarget = profile.waterTargetLiters || 2.5;
  const waterCurrent = profile.todayWaterLiters || 0;
  const waterProgress = Math.min((waterCurrent / waterTarget) * 100, 100);

  const saveSettings = () => {
    let calorieTarget = 0;
    if (settings.useManualCalories) {
      calorieTarget = settings.manualCalorieTarget;
    } else {
      const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
      const tdee = calculateTDEE(bmr, profile.activityLevel);
      calorieTarget = getRecommendedCalories(tdee, settings.fitnessGoal);
    }

    let finalTargets;
    if (settings.useManualMacros) {
      finalTargets = {
        calories: Math.round(calorieTarget),
        protein: settings.manualProtein || 0,
        carbs: settings.manualCarbs || 0,
        fats: settings.manualFats || 0,
        fiber: settings.manualFiber || 25,
        sugar: settings.manualSugar || 50,
        sodium: settings.manualSodium || 2300,
        cholesterol: profile.targets?.cholesterol || 300,
      };
    } else {
      finalTargets = calculateMacrosFromCalories(calorieTarget, profile.weight);
    }

    setProfile({ 
      ...profile, 
      fitnessGoal: settings.fitnessGoal,
      useManualCalories: settings.useManualCalories, 
      manualCalorieTarget: settings.manualCalorieTarget,
      useManualMacros: settings.useManualMacros,
      manualMacroTargets: {
        protein: settings.manualProtein || 0,
        carbs: settings.manualCarbs || 0,
        fats: settings.manualFats || 0,
        fiber: settings.manualFiber || 25,
        sugar: settings.manualSugar || 50,
        sodium: settings.manualSodium || 2300,
      },
      targets: finalTargets,
      theme: settings.theme
    });
    
    toast({ title: "Updated", description: "Preferences updated successfully." });
    setIsSettingsOpen(false);
  };

  return (
    <div className="space-y-8 pb-24 px-6 pt-10 animate-fade-in">
      <header className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <User className="w-5 h-5" />
            <h1 className="text-3xl font-headline font-bold leading-none tracking-tight">
              Hey, {profile.name.split(' ')[0]}
            </h1>
          </div>
          <div className="flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full w-fit">
            <Flame className="w-4 h-4 text-primary fill-current" />
            <span className="text-[11px] font-bold text-primary uppercase tracking-wider">
              {currentStreak} Day Consistency
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-2xl w-12 h-12 glass-card premium-btn">
                <Settings className="w-5 h-5 text-muted-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card text-foreground rounded-3xl max-h-[85vh] overflow-y-auto">
              <DialogHeader className="text-center pb-4">
                <DialogTitle className="text-2xl font-headline font-bold">Preferences</DialogTitle>
                <DialogDescription>Customize your daily targets</DialogDescription>
              </DialogHeader>
              <div className="space-y-8 py-2">
                <div className="space-y-4">
                  <Label className="text-xs font-bold uppercase tracking-widest text-primary">App Theme</Label>
                  <Select 
                    value={settings.theme} 
                    onValueChange={(v) => setSettings(s => ({ ...s, theme: v as AppTheme }))}
                  >
                    <SelectTrigger className="bg-secondary/50 h-12 rounded-xl">
                      <SelectValue placeholder="Select theme..." />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      <SelectItem value="auto">
                        <div className="flex items-center gap-2">
                          <Monitor className="w-4 h-4" /> System Auto
                        </div>
                      </SelectItem>
                      <SelectItem value="light">
                        <div className="flex items-center gap-2">
                          <Sun className="w-4 h-4" /> Light Mode
                        </div>
                      </SelectItem>
                      <SelectItem value="dark">
                        <div className="flex items-center gap-2">
                          <Moon className="w-4 h-4" /> Dark Mode
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <Label className="text-xs font-bold uppercase tracking-widest text-primary">Mission</Label>
                  <Select 
                    value={settings.fitnessGoal} 
                    onValueChange={(v) => setSettings(s => ({ ...s, fitnessGoal: v as FitnessGoal }))}
                  >
                    <SelectTrigger className="bg-secondary/50 h-12 rounded-xl">
                      <SelectValue placeholder="Select a goal..." />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      <SelectItem value="fat_loss">Fat Loss (Cut)</SelectItem>
                      <SelectItem value="maintain_weight">Maintain Weight</SelectItem>
                      <SelectItem value="lean_bulk">Lean Bulk</SelectItem>
                      <SelectItem value="muscle_gain">Maximum Gain</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-widest text-primary">Daily Fuel</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">Auto</span>
                      <Switch 
                        checked={!settings.useManualCalories} 
                        onCheckedChange={(checked) => setSettings(s => ({ ...s, useManualCalories: !checked }))} 
                      />
                    </div>
                  </div>
                  {settings.useManualCalories && (
                    <div className="animate-fade-in">
                      <Input 
                        type="number" 
                        value={settings.manualCalorieTarget || ''} 
                        onChange={e => setSettings(s => ({ ...s, manualCalorieTarget: parseInt(e.target.value) || 0 }))} 
                        className="bg-secondary/50 h-12 rounded-xl text-center font-bold text-lg"
                        placeholder="Target Calories"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-widest text-primary">Macros (g)</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">Auto</span>
                      <Switch 
                        checked={!settings.useManualMacros} 
                        onCheckedChange={(checked) => setSettings(s => ({ ...s, useManualMacros: !checked }))} 
                      />
                    </div>
                  </div>
                  {settings.useManualMacros && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1 text-center">
                          <Label className="text-[10px] font-bold text-muted-foreground">P</Label>
                          <Input 
                            type="number" 
                            value={settings.manualProtein || ''} 
                            onChange={e => setSettings(s => ({ ...s, manualProtein: parseInt(e.target.value) || 0 }))}
                            className="bg-secondary/50 h-10 rounded-lg text-center"
                          />
                        </div>
                        <div className="space-y-1 text-center">
                          <Label className="text-[10px] font-bold text-muted-foreground">C</Label>
                          <Input 
                            type="number" 
                            value={settings.manualCarbs || ''} 
                            onChange={e => setSettings(s => ({ ...s, manualCarbs: parseInt(e.target.value) || 0 }))}
                            className="bg-secondary/50 h-10 rounded-lg text-center"
                          />
                        </div>
                        <div className="space-y-1 text-center">
                          <Label className="text-[10px] font-bold text-muted-foreground">F</Label>
                          <Input 
                            type="number" 
                            value={settings.manualFats || ''} 
                            onChange={e => setSettings(s => ({ ...s, manualFats: parseInt(e.target.value) || 0 }))}
                            className="bg-secondary/50 h-10 rounded-lg text-center"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1 text-center">
                          <Label className="text-[10px] font-bold text-muted-foreground">Fiber</Label>
                          <Input 
                            type="number" 
                            value={settings.manualFiber || ''} 
                            onChange={e => setSettings(s => ({ ...s, manualFiber: parseInt(e.target.value) || 0 }))}
                            className="bg-secondary/50 h-10 rounded-lg text-center"
                          />
                        </div>
                        <div className="space-y-1 text-center">
                          <Label className="text-[10px] font-bold text-muted-foreground">Sugar</Label>
                          <Input 
                            type="number" 
                            value={settings.manualSugar || ''} 
                            onChange={e => setSettings(s => ({ ...s, manualSugar: parseInt(e.target.value) || 0 }))}
                            className="bg-secondary/50 h-10 rounded-lg text-center"
                          />
                        </div>
                        <div className="space-y-1 text-center">
                          <Label className="text-[10px] font-bold text-muted-foreground">Sodium</Label>
                          <Input 
                            type="number" 
                            value={settings.manualSodium || ''} 
                            onChange={e => setSettings(s => ({ ...s, manualSodium: parseInt(e.target.value) || 0 }))}
                            className="bg-secondary/50 h-10 rounded-lg text-center"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter className="pt-6">
                <Button onClick={saveSettings} className="w-full h-12 rounded-2xl font-bold premium-btn">Apply Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" size="icon" onClick={() => signOut(auth)} className="rounded-2xl w-12 h-12 glass-card premium-btn">
            <LogOut className="w-5 h-5 text-destructive" />
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6">
        <Card className="glass-card rounded-[2rem] overflow-hidden border-none group relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="pb-2 px-8 pt-8">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs font-bold flex items-center gap-2 tracking-[0.2em] text-muted-foreground">
                <Activity className="w-4 h-4 text-primary" /> ENERGY
              </CardTitle>
              <span className="text-xl font-headline font-black text-foreground">
                {Math.round(totals.calories)} <span className="text-xs font-bold text-muted-foreground">/ {profile.targets.calories}</span>
              </span>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8 space-y-8">
            <div className="space-y-3">
              <Progress value={calProgress} className="h-4 bg-secondary/50 overflow-hidden" />
              <div className="flex justify-between items-center">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                  {Math.max(0, Math.round(profile.targets.calories - totals.calories))} kcal to go
                </p>
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t">
              {[
                { label: 'Protein', value: totals.protein, target: profile.targets.protein, prog: proteinProgress, color: 'primary' },
                { label: 'Carbs', value: totals.carbs, target: profile.targets.carbs, prog: carbProgress, color: 'accent' },
                { label: 'Fats', value: totals.fat, target: profile.targets.fats, prog: fatProgress, color: 'orange-500' },
              ].map((m) => (
                <div key={m.label} className="text-center space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">{m.label}</p>
                  <div className="flex flex-col items-center">
                    <p className="text-base font-headline font-bold">{Math.round(m.value)}g</p>
                    <p className="text-[10px] font-bold text-muted-foreground">/ {Math.round(m.target)}g</p>
                  </div>
                  <Progress value={m.prog} className={cn("h-1.5 bg-secondary/50", m.color === 'primary' ? 'bg-primary' : m.color === 'accent' ? 'bg-accent' : 'bg-orange-500')} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card className="glass-card rounded-3xl border-none">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-400" /> HYDRATION
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-center">
                  <p className="text-2xl font-headline font-bold leading-none">{waterCurrent.toFixed(1)}L</p>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">Goal: {waterTarget}L</p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button 
                    variant="ghost" size="icon" className="w-8 h-8 rounded-full bg-blue-400/10 text-blue-400"
                    onClick={() => addWater(0.25)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" size="icon" className="w-8 h-8 rounded-full bg-secondary/50 text-muted-foreground"
                    onClick={() => addWater(-0.25)}
                    disabled={waterCurrent <= 0}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <Progress value={waterProgress} className="h-1.5 bg-blue-400/10 [&>div]:bg-blue-400" />
            </CardContent>
          </Card>

          <Card className="glass-card rounded-3xl border-none">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <PieChart className="w-4 h-4 text-accent" /> VITALS
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0 space-y-3">
              {[
                { label: 'Fiber', val: totals.fiber, target: profile.targets.fiber, color: 'bg-accent' },
                { label: 'Sugar', val: totals.sugar, target: profile.targets.sugar, color: 'bg-orange-400' },
                { label: 'Sodium', val: totals.sodium, target: profile.targets.sodium, color: 'bg-blue-400' },
              ].map((v) => (
                <div key={v.label} className="space-y-1">
                  <div className="flex justify-between text-[9px] font-bold text-muted-foreground uppercase">
                    <span>{v.label}</span>
                    <span>{Math.round(v.val)} / {v.target}{v.label === 'Sodium' ? 'mg' : 'g'}</span>
                  </div>
                  <Progress value={Math.min((v.val / v.target) * 100, 100)} className={cn("h-1 bg-secondary/50", v.color)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="glass-card rounded-[2rem] border-none bg-gradient-to-br from-accent/5 to-transparent">
          <CardHeader className="px-8 pt-8 pb-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs font-bold flex items-center gap-2 tracking-[0.2em] text-accent uppercase">
                <Sparkles className="w-4 h-4" /> COACH INSIGHTS
              </CardTitle>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full bg-secondary/50" 
                onClick={fetchCoachInsights}
                disabled={isCoachLoading}
              >
                {isCoachLoading ? <Loader2 className="w-3 h-3 animate-spin text-accent" /> : <RefreshCw className="w-3 h-3 text-accent" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            {isCoachLoading ? (
              <div className="space-y-3 py-2">
                <div className="h-2 bg-accent/10 animate-pulse rounded-full w-3/4" />
                <div className="h-2 bg-accent/10 animate-pulse rounded-full w-1/2" />
              </div>
            ) : coachSuggestions.length > 0 ? (
              <ul className="space-y-3">
                {coachSuggestions.map((s, i) => (
                  <li key={i} className="text-[13px] font-medium flex gap-3 leading-snug text-foreground/90">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-[7px] shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic font-medium opacity-60">
                Awaiting more data to provide optimal guidance...
              </p>
            )}
          </CardContent>
        </Card>

        <WeeklySummary />

        <div className="space-y-4">
          <h3 className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.3em] px-2">Achievements</h3>
          <div className="flex gap-4 overflow-x-auto pb-6 px-1 scrollbar-hide">
            {[
              { label: '3 DAY', icon: <Flame className="w-5 h-5" />, done: currentStreak >= 3 },
              { label: '7 DAY', icon: <Star className="w-5 h-5" />, done: currentStreak >= 7 },
              { label: '30 DAY', icon: <Trophy className="w-5 h-5" />, done: currentStreak >= 30 },
              { label: 'RECRUIT', icon: <TrendingUp className="w-5 h-5" />, done: workoutLogs.length > 0 },
              { label: 'FUEL MASTER', icon: <Target className="w-5 h-5" />, done: totals.protein >= profile.targets.protein },
            ].map((m, i) => (
              <div key={i} className={cn(
                "shrink-0 w-24 h-28 rounded-3xl border flex flex-col items-center justify-center gap-3 transition-all duration-500 shadow-sm",
                m.done ? "bg-primary/5 border-primary/20 text-primary shadow-primary/5 scale-100" : "bg-secondary/50 border-transparent text-muted-foreground/30 grayscale opacity-40 scale-95"
              )}>
                <div className={cn("p-2 rounded-full", m.done ? "bg-primary/10" : "bg-transparent")}>
                  {m.icon}
                </div>
                <span className="text-[9px] font-black uppercase tracking-tighter text-center px-2">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
