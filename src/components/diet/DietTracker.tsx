"use client"

import React, { useState } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Coffee, Sun, Moon, Apple, AlertCircle, Sparkles, Loader2, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { calculateFoodMacros } from '@/ai/flows/calculate-food-macros';
import { useToast } from '@/hooks/use-toast';

const QUICK_FOODS = [
  { name: 'Chicken Breast (150g)', calories: 250, protein: 45, carbs: 0, fat: 5, fiber: 0, sugar: 0, sodium: 110, cholesterol: 125 },
  { name: 'White Rice (200g)', calories: 260, protein: 5, carbs: 56, fat: 0, fiber: 1, sugar: 0, sodium: 2, cholesterol: 0 },
  { name: 'Eggs (2 Large)', calories: 140, protein: 12, carbs: 1, fat: 10, fiber: 0, sugar: 0, sodium: 140, cholesterol: 370 },
  { name: 'Whey Protein (1 scoop)', calories: 120, protein: 24, carbs: 3, fat: 2, fiber: 0, sugar: 1, sodium: 50, cholesterol: 30 },
  { name: 'Oats (50g)', calories: 190, protein: 6, carbs: 33, fat: 3, fiber: 5, sugar: 0, sodium: 0, cholesterol: 0 },
];

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export function DietTracker() {
  const { todayFoodEntries, addFoodEntry, deleteFoodEntry } = useApp();
  const { toast } = useToast();
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [quickMealType, setQuickMealType] = useState<MealType | "">("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [customFood, setCustomFood] = useState({ 
    name: '', 
    calories: 0, 
    protein: 0, 
    carbs: 0, 
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
    cholesterol: 0,
    mealType: '' as MealType | ''
  });

  const handleQuickAdd = (food: typeof QUICK_FOODS[0]) => {
    if (!quickMealType) return;
    addFoodEntry({ ...food, mealType: quickMealType });
    toast({
      title: "Food Added",
      description: `${food.name} added to ${quickMealType}.`,
    });
  };

  const handleAddCustom = () => {
    if (!customFood.name || !customFood.mealType) return;
    addFoodEntry({ 
      name: customFood.name,
      calories: customFood.calories,
      protein: customFood.protein,
      carbs: customFood.carbs,
      fat: customFood.fat,
      fiber: customFood.fiber,
      sugar: customFood.sugar,
      sodium: customFood.sodium,
      cholesterol: customFood.cholesterol,
      mealType: customFood.mealType as MealType 
    });
    setCustomFood({ 
      name: '', calories: 0, protein: 0, carbs: 0, fat: 0, 
      fiber: 0, sugar: 0, sodium: 0, cholesterol: 0,
      mealType: '' 
    });
    toast({
      title: "Food Added",
      description: "Custom entry saved successfully.",
    });
    setIsAddFoodOpen(false);
  };

  const handleAnalyzeWithAI = async () => {
    if (!customFood.name) {
      toast({
        variant: "destructive",
        title: "Input Required",
        description: "Please enter a food name first.",
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await calculateFoodMacros({ foodName: customFood.name });
      setCustomFood(prev => ({
        ...prev,
        calories: Math.round(result.calories),
        protein: Math.round(result.protein),
        carbs: Math.round(result.carbs),
        fat: Math.round(result.fat),
        fiber: Math.round(result.fiber),
        sugar: Math.round(result.sugar),
        sodium: Math.round(result.sodium),
        cholesterol: Math.round(result.cholesterol),
      }));
      toast({
        title: "Analysis Complete",
        description: result.rationale,
      });
    } catch (error) {
      console.error("AI Analysis failed:", error);
      toast({
        variant: "destructive",
        title: "AI Analysis Failed",
        description: "Could not estimate nutrition. Please enter manually.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNumericChange = (field: keyof typeof customFood, value: string) => {
    const parsed = parseFloat(value);
    setCustomFood(p => ({ ...p, [field]: isNaN(parsed) ? 0 : parsed }));
  };

  const meals = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
  const mealIcons = { 
    breakfast: <Coffee className="w-4 h-4" />, 
    lunch: <Sun className="w-4 h-4" />, 
    dinner: <Moon className="w-4 h-4" />, 
    snack: <Apple className="w-4 h-4" /> 
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-headline font-bold">Today's Diet</h2>
        <Dialog open={isAddFoodOpen} onOpenChange={setIsAddFoodOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="rounded-full bg-accent hover:bg-accent/90">
              <Plus className="w-4 h-4 mr-1" /> Add Food
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card text-foreground border-white/10 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Food Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Meal Category</Label>
                <Select 
                  value={customFood.mealType} 
                  onValueChange={(v) => setCustomFood(p => ({ ...p, mealType: v as MealType }))}
                >
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select a meal..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="breakfast">Breakfast</SelectItem>
                    <SelectItem value="lunch">Lunch</SelectItem>
                    <SelectItem value="dinner">Dinner</SelectItem>
                    <SelectItem value="snack">Snacks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Food Name</Label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="e.g. 2 eggs or chicken breast"
                    value={customFood.name} 
                    onChange={e => setCustomFood(p => ({...p, name: e.target.value}))} 
                    className="flex-1 bg-white/5 border-white/10"
                  />
                  <Button 
                    type="button"
                    size="icon" 
                    variant="secondary" 
                    onClick={handleAnalyzeWithAI}
                    disabled={isAnalyzing || !customFood.name}
                    title="Estimate with AI"
                  >
                    {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Calories</Label>
                  <Input type="number" value={customFood.calories || ''} onChange={e => handleNumericChange('calories', e.target.value)} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label>Protein (g)</Label>
                  <Input type="number" value={customFood.protein || ''} onChange={e => handleNumericChange('protein', e.target.value)} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label>Carbs (g)</Label>
                  <Input type="number" value={customFood.carbs || ''} onChange={e => handleNumericChange('carbs', e.target.value)} className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label>Fat (g)</Label>
                  <Input type="number" value={customFood.fat || ''} onChange={e => handleNumericChange('fat', e.target.value)} className="bg-white/5 border-white/10" />
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Other Nutrients</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Fiber (g)</Label>
                    <Input type="number" value={customFood.fiber || ''} onChange={e => handleNumericChange('fiber', e.target.value)} className="bg-white/5 h-8" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Sugar (g)</Label>
                    <Input type="number" value={customFood.sugar || ''} onChange={e => handleNumericChange('sugar', e.target.value)} className="bg-white/5 h-8" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Sodium (mg)</Label>
                    <Input type="number" value={customFood.sodium || ''} onChange={e => handleNumericChange('sodium', e.target.value)} className="bg-white/5 h-8" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Cholesterol (mg)</Label>
                    <Input type="number" value={customFood.cholesterol || ''} onChange={e => handleNumericChange('cholesterol', e.target.value)} className="bg-white/5 h-8" />
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleAddCustom} 
                className="w-full bg-primary hover:bg-primary/90 mt-4" 
                disabled={!customFood.name || !customFood.mealType || isAnalyzing}
              >
                Save Entry
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-muted-foreground">QUICK ADD</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">Add to:</span>
            <Select value={quickMealType} onValueChange={(v) => setQuickMealType(v as MealType)}>
              <SelectTrigger className="h-7 text-[10px] w-32 bg-primary/5 border-primary/20">
                <SelectValue placeholder="Select Meal..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="breakfast">Breakfast</SelectItem>
                <SelectItem value="lunch">Lunch</SelectItem>
                <SelectItem value="dinner">Dinner</SelectItem>
                <SelectItem value="snack">Snacks</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {!quickMealType && (
          <div className="flex items-center gap-2 text-[10px] text-accent animate-pulse">
            <AlertCircle className="w-3 h-3" />
            Please select a meal category above to use Quick Add
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {QUICK_FOODS.map(food => (
            <Button 
              key={food.name} 
              variant="outline" 
              className={`whitespace-nowrap rounded-full border-primary/20 text-xs h-8 ${!quickMealType ? 'opacity-50 grayscale' : 'bg-primary/5'}`}
              onClick={() => handleQuickAdd(food)}
              disabled={!quickMealType}
            >
              {food.name.split(' (')[0]}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {meals.map(meal => {
          const entries = todayFoodEntries.filter(e => e.mealType === meal);
          const mealTotalCals = entries.reduce((acc, curr) => acc + curr.calories, 0);

          return (
            <Card key={meal} className="glass-card border-white/5">
              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2 capitalize font-semibold">
                    <span className="p-1.5 rounded-md bg-secondary text-primary">
                      {mealIcons[meal]}
                    </span>
                    {meal}
                  </div>
                  <span className="text-sm font-medium">{mealTotalCals} kcal</span>
                </div>
                
                {entries.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">No entries for {meal}</p>
                ) : (
                  <ul className="space-y-2">
                    {entries.map(e => (
                      <li key={e.id} className="flex justify-between items-center text-xs py-2 border-b border-white/5 last:border-0 group">
                        <div className="flex-1 min-w-0">
                          <p className="text-muted-foreground truncate">{e.name}</p>
                          <p className="text-[10px] text-muted-foreground/60">P: {e.protein}g • C: {e.carbs}g • F: {e.fat}g • Fib: {e.fiber}g</p>
                        </div>
                        <div className="flex items-center gap-3 ml-2 shrink-0">
                          <span className="font-medium">{e.calories} kcal</span>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button 
                                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                title="Delete entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="glass-card text-foreground border-white/10">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Entry</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this food entry?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-transparent border-white/10">Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => deleteFoodEntry(e.id)}
                                  className="bg-destructive hover:bg-destructive/90 text-white"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
