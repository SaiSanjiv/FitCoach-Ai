"use client"

import React, { useMemo, useState, useEffect } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, TrendingUp, Target, Scale, Loader2, Sparkles, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generateWeeklySummary, WeeklySummaryOutput } from '@/ai/flows/weekly-progress-summary';

export function WeeklySummary() {
  const { foodEntries, workoutLogs, weightHistory, profile } = useApp();
  const [aiInsight, setAiInsight] = useState<WeeklySummaryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const stats = useMemo(() => {
    if (!profile) return null;

    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    const weekFood = foodEntries.filter(e => e.timestamp >= sevenDaysAgo);
    const weekWorkouts = workoutLogs.filter(w => w.timestamp >= sevenDaysAgo);
    const weekWeights = weightHistory.filter(w => w.timestamp >= sevenDaysAgo);

    // Calories & Macros
    const totalCals = weekFood.reduce((sum, e) => sum + e.calories, 0);
    const avgCals = weekFood.length > 0 ? totalCals / 7 : 0;
    
    const avgProtein = weekFood.reduce((sum, e) => sum + e.protein, 0) / 7;
    const avgCarbs = weekFood.reduce((sum, e) => sum + e.carbs, 0) / 7;
    const avgFat = weekFood.reduce((sum, e) => sum + e.fat, 0) / 7;

    const proteinAdherence = (avgProtein / profile.targets.protein) * 100;
    const carbsAdherence = (avgCarbs / profile.targets.carbs) * 100;
    const fatAdherence = (avgFat / profile.targets.fats) * 100;

    // Weight Change
    let weightChange = 0;
    if (weekWeights.length >= 2) {
      const sorted = [...weekWeights].sort((a, b) => a.timestamp - b.timestamp);
      weightChange = sorted[sorted.length - 1].weight - sorted[0].weight;
    }

    // Strength Highlights
    const highlights: { exercise: string; bestWeight: number }[] = [];
    const exerciseMap = new Map<string, number>();
    
    weekWorkouts.forEach(log => {
      log.exercises.forEach(ex => {
        const currentBest = exerciseMap.get(ex.name) || 0;
        if (ex.weight > currentBest) {
          exerciseMap.set(ex.name, ex.weight);
        }
      });
    });

    Array.from(exerciseMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .forEach(([exercise, bestWeight]) => {
        highlights.push({ exercise, bestWeight });
      });

    return {
      avgCalories: Math.round(avgCals),
      proteinAdherence: Math.round(proteinAdherence),
      carbsAdherence: Math.round(carbsAdherence),
      fatAdherence: Math.round(fatAdherence),
      workoutsCount: weekWorkouts.length,
      weightChange: parseFloat(weightChange.toFixed(1)),
      strengthHighlights: highlights,
      fitnessGoal: profile.fitnessGoal
    };
  }, [foodEntries, workoutLogs, weightHistory, profile]);

  const fetchAiSummary = async () => {
    if (!stats || isLoading) return;
    setIsLoading(true);
    try {
      const result = await generateWeeklySummary(stats);
      setAiInsight(result);
    } catch (error) {
      console.error("Weekly summary fetch failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (stats && !aiInsight) {
      fetchAiSummary();
    }
  }, [stats]);

  if (!stats) return null;

  return (
    <Card className="glass-card border-primary/20 overflow-hidden">
      <CardHeader className="p-4 pb-2 border-b border-white/5 bg-primary/5 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-bold font-headline uppercase tracking-tight">Weekly Summary</CardTitle>
        </div>
        <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">Last 7 Days</Badge>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Avg Calories</p>
            <p className="text-xl font-headline font-bold text-foreground">{stats.avgCalories} <span className="text-[10px] font-normal text-muted-foreground">/day</span></p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Weight Δ</p>
            <div className="flex items-center gap-1">
              <TrendingUp className={`w-3 h-3 ${stats.weightChange > 0 ? 'text-blue-400' : 'text-green-400'}`} />
              <p className="text-xl font-headline font-bold text-foreground">
                {stats.weightChange > 0 ? '+' : ''}{stats.weightChange} kg
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] text-muted-foreground uppercase font-bold">Macro Adherence</p>
          <div className="flex gap-4">
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Protein</p>
              <p className="text-xs font-bold text-primary">{stats.proteinAdherence}%</p>
            </div>
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Carbs</p>
              <p className="text-xs font-bold text-accent">{stats.carbsAdherence}%</p>
            </div>
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Fats</p>
              <p className="text-xs font-bold text-orange-400">{stats.fatAdherence}%</p>
            </div>
          </div>
        </div>

        {stats.strengthHighlights.length > 0 && (
          <div className="p-3 rounded-lg bg-secondary/30 space-y-2">
            <p className="text-[10px] text-muted-foreground uppercase font-bold flex items-center gap-1">
              <Target className="w-3 h-3" /> Strength Highlights
            </p>
            <div className="grid grid-cols-1 gap-1">
              {stats.strengthHighlights.map((h, i) => (
                <p key={i} className="text-xs font-medium">
                  • {h.exercise}: <span className="text-primary font-bold">{h.bestWeight}kg</span>
                </p>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-white/5">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-4 h-4 animate-spin text-primary mr-2" />
              <p className="text-[10px] text-muted-foreground">Analyzing week...</p>
            </div>
          ) : aiInsight ? (
            <div className="space-y-3">
              <div className="flex gap-2">
                <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-foreground italic">"{aiInsight.insight}"</p>
              </div>
              <div className="p-2 rounded bg-primary/10 border border-primary/20">
                <p className="text-[9px] font-bold text-primary uppercase mb-1">Coach Recommendation</p>
                <p className="text-[11px] font-medium leading-tight">{aiInsight.recommendation}</p>
              </div>
            </div>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full text-[10px] h-8 text-muted-foreground hover:text-primary"
              onClick={fetchAiSummary}
            >
              Generate Weekly Insights
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
