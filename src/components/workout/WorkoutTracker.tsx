
"use client"

import React, { useState, useMemo } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dumbbell, Plus, Play, History, Trophy, Trash2, Edit2, Check, X } from 'lucide-react';
import { Exercise, WorkoutPlan } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

const SUGGESTED_EXERCISES = [
  "Bench Press", "Incline Dumbbell Press", "Cable Fly",
  "Lat Pulldown", "Barbell Row", "Seated Cable Row",
  "Shoulder Press", "Lateral Raise", "Rear Delt Fly",
  "Bicep Curl", "Hammer Curl", "Tricep Pushdown",
  "Squat", "Leg Press", "Romanian Deadlift"
];

export function WorkoutTracker() {
  const { workoutLogs, workoutPlans, addWorkoutLog, addWorkoutPlan, updateWorkoutPlan, deleteWorkoutPlan } = useApp();
  const { toast } = useToast();
  const [isLogging, setIsLogging] = useState(false);
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null);
  const [currentSessionExercises, setCurrentSessionExercises] = useState<Exercise[]>([]);
  
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState({
    title: '',
    exercises: [] as Exercise[]
  });
  
  const [exerciseForm, setExerciseForm] = useState<Exercise>({
    name: '',
    sets: 3,
    reps: '10',
    weight: 0,
    targetMuscle: '',
  });

  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleExerciseNameChange = (name: string) => {
    setExerciseForm(p => ({ ...p, name }));
    if (name.length > 1) {
      const filtered = SUGGESTED_EXERCISES.filter(ex => 
        ex.toLowerCase().includes(name.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (name: string) => {
    setExerciseForm(p => ({ ...p, name }));
    setSuggestions([]);
  };

  const handleOpenNewPlan = () => {
    setEditingPlanId(null);
    setPlanForm({ title: '', exercises: [] });
    setIsPlanDialogOpen(true);
  };

  const handleEditPlan = (plan: WorkoutPlan) => {
    setEditingPlanId(plan.id);
    setPlanForm({ title: plan.title, exercises: [...plan.exercises] });
    setIsPlanDialogOpen(true);
  };

  const addExerciseToPlan = () => {
    if (!exerciseForm.name) return;
    setPlanForm(prev => ({
      ...prev,
      exercises: [...prev.exercises, { 
        ...exerciseForm,
        targetMuscle: exerciseForm.targetMuscle || '' // Ensure no undefined
      }]
    }));
    setExerciseForm({ name: '', sets: 3, reps: '10', weight: 0, targetMuscle: '' });
    setSuggestions([]);
  };

  const removeExerciseFromPlan = (index: number) => {
    setPlanForm(prev => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index)
    }));
  };

  const savePlan = () => {
    if (!planForm.title || planForm.exercises.length === 0) return;
    
    // Clean data before sending to Firestore
    const cleanedPlan = {
      title: planForm.title,
      exercises: planForm.exercises.map(ex => ({
        name: ex.name,
        sets: Number(ex.sets),
        reps: String(ex.reps),
        weight: Number(ex.weight),
        targetMuscle: ex.targetMuscle || ''
      }))
    };

    if (editingPlanId) {
      updateWorkoutPlan(editingPlanId, cleanedPlan);
      toast({ title: "Workout Updated", description: "Changes saved to your library." });
    } else {
      addWorkoutPlan(cleanedPlan);
      toast({ title: "Workout Created", description: "New plan added to your library." });
    }
    setIsPlanDialogOpen(false);
  };

  const startWorkout = (plan: WorkoutPlan) => {
    setActivePlan(plan);
    setCurrentSessionExercises(plan.exercises.map(ex => ({ ...ex })));
    setIsLogging(true);
  };

  const finishWorkout = () => {
    if (!activePlan) return;
    addWorkoutLog({
      date: new Date().toLocaleDateString(),
      title: activePlan.title,
      exercises: currentSessionExercises.map(ex => ({
        ...ex,
        weight: Number(ex.weight) || 0
      })),
      timestamp: Date.now()
    });
    setIsLogging(false);
    setActivePlan(null);
    setCurrentSessionExercises([]);
  };

  if (isLogging && activePlan) {
    return (
      <div className="p-4 space-y-6 pb-24 animate-fade-in">
        <header className="flex justify-between items-center">
          <h2 className="text-2xl font-headline font-bold">{activePlan.title}</h2>
          <Button variant="outline" size="sm" onClick={() => setIsLogging(false)}>Cancel</Button>
        </header>

        <div className="space-y-4">
          {currentSessionExercises.map((ex, i) => (
            <Card key={i} className="glass-card">
              <CardContent className="p-4 flex justify-between items-center">
                <div className="flex-1">
                  <h4 className="font-semibold">{ex.name}</h4>
                  <p className="text-xs text-muted-foreground">
                    {ex.targetMuscle && <span>{ex.targetMuscle} • </span>}
                    {ex.sets} sets x {ex.reps} reps
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">kg</Label>
                    <Input 
                      type="number" 
                      className="h-8 text-xs bg-secondary/50" 
                      value={ex.weight || ''} 
                      onChange={e => {
                        const newExs = [...currentSessionExercises];
                        newExs[i].weight = parseInt(e.target.value) || 0;
                        setCurrentSessionExercises(newExs);
                      }}
                    />
                  </div>
                  <Check className="w-5 h-5 text-accent" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button onClick={finishWorkout} className="w-full h-12 bg-accent hover:bg-accent/90 font-bold">
          FINISH WORKOUT
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-headline font-bold">Training</h2>
        <Dialog open={isPlanDialogOpen} onOpenChange={setIsPlanDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={handleOpenNewPlan} className="rounded-full bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-1" /> New Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card text-foreground border-white/10 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPlanId ? 'Edit Workout Plan' : 'Create Workout Plan'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Plan Title</Label>
                <Input 
                  placeholder="e.g. Push Day, Leg Power" 
                  value={planForm.title} 
                  onChange={e => setPlanForm(p => ({ ...p, title: e.target.value }))}
                  className="bg-white/5"
                />
              </div>

              <div className="p-3 rounded-xl border border-dashed border-white/10 space-y-3">
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Add Exercise</p>
                <div className="relative">
                  <Input 
                    placeholder="Exercise Name" 
                    value={exerciseForm.name} 
                    onChange={e => handleExerciseNameChange(e.target.value)}
                    className="bg-white/5 h-8 text-xs"
                  />
                  {suggestions.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-card border border-white/10 rounded-lg shadow-xl overflow-hidden">
                      {suggestions.map(s => (
                        <button 
                          key={s}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-primary/10 transition-colors border-b border-white/5 last:border-0"
                          onClick={() => selectSuggestion(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <Input 
                  placeholder="Target Muscle (e.g. Chest)" 
                  value={exerciseForm.targetMuscle} 
                  onChange={e => setExerciseForm(p => ({ ...p, targetMuscle: e.target.value }))}
                  className="bg-white/5 h-8 text-xs"
                />
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-[10px] min-w-8">Sets</Label>
                    <Input 
                      type="number" 
                      value={exerciseForm.sets} 
                      onChange={e => setExerciseForm(p => ({ ...p, sets: parseInt(e.target.value) || 0 }))}
                      className="bg-white/5 h-8 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-[10px] min-w-8">Reps</Label>
                    <Input 
                      value={exerciseForm.reps} 
                      onChange={e => setExerciseForm(p => ({ ...p, reps: e.target.value }))}
                      className="bg-white/5 h-8 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-[10px] min-w-8">Weight</Label>
                    <Input 
                      type="number" 
                      value={exerciseForm.weight || ''} 
                      onChange={e => setExerciseForm(p => ({ ...p, weight: parseInt(e.target.value) || 0 }))}
                      className="bg-white/5 h-8 text-xs"
                    />
                  </div>
                </div>
                <Button variant="secondary" size="sm" className="w-full h-8 text-[10px]" onClick={addExerciseToPlan}>
                  <Plus className="w-3 h-3 mr-1" /> Add to List
                </Button>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Exercise List</p>
                {planForm.exercises.length === 0 ? (
                  <p className="text-[10px] italic text-muted-foreground">No exercises added yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {planForm.exercises.map((ex, i) => (
                      <li key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                        <div className="flex-1">
                          <p className="text-xs font-semibold">{ex.name}</p>
                          <p className="text-[9px] text-muted-foreground">{ex.sets}x{ex.reps} @ {ex.weight}kg {ex.targetMuscle ? `• ${ex.targetMuscle}` : ''}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeExerciseFromPlan(i)}>
                          <X className="w-3 h-3" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button onClick={savePlan} className="w-full" disabled={!planForm.title || planForm.exercises.length === 0}>
                {editingPlanId ? 'Save Changes' : 'Create Plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">Your Plans</h3>
        {workoutPlans.length === 0 ? (
          <Card className="glass-card border-dashed border-primary/20">
            <CardContent className="p-8 text-center space-y-4">
              <Dumbbell className="w-8 h-8 text-muted-foreground mx-auto opacity-20" />
              <p className="text-xs text-muted-foreground">Your library is empty. Create a custom plan to get started!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {workoutPlans.map(plan => (
              <Card key={plan.id} className="glass-card group overflow-hidden">
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex-1">
                    <h4 className="font-bold text-sm">{plan.title}</h4>
                    <p className="text-[10px] text-muted-foreground">{plan.exercises.length} exercises</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleEditPlan(plan)}>
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="glass-card text-foreground border-white/10">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Workout Plan</AlertDialogTitle>
                          <AlertDialogDescription>Are you sure? This will permanently remove "{plan.title}" from your library.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-transparent">Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteWorkoutPlan(plan.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <Button size="sm" className="h-8 rounded-full bg-accent hover:bg-accent/90 px-4" onClick={() => startWorkout(plan)}>
                      <Play className="w-3 h-3 mr-1 fill-current" /> Start
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-widest">
          <History className="w-4 h-4" /> Recent Sessions
        </div>
        {workoutLogs.length === 0 ? (
          <p className="text-xs text-center py-8 text-muted-foreground italic">No training history yet.</p>
        ) : (
          workoutLogs.map(log => (
            <Card key={log.id} className="glass-card">
              <CardContent className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-bold text-sm">{log.title}</p>
                  <p className="text-[10px] text-muted-foreground">{log.date} • {log.exercises.length} exercises</p>
                </div>
                <Trophy className="w-4 h-4 text-accent/50" />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
