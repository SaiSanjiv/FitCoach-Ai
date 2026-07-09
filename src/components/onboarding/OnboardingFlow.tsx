"use client"

import React, { useState } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { calculateBMR, calculateTDEE, getRecommendedCalories, calculateMacrosFromCalories } from '@/lib/calculations';
import { ActivityLevel, FitnessGoal, WorkoutExperience } from '@/lib/types';
import { ArrowRight, ArrowLeft, Trophy } from 'lucide-react';

export function OnboardingFlow() {
  const { setProfile } = useApp();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    age: 25,
    gender: 'male' as 'male' | 'female',
    height: 175,
    weight: 75,
    activityLevel: 'moderate' as ActivityLevel,
    fitnessGoal: 'fat_loss' as FitnessGoal,
    workoutExperience: 'beginner' as WorkoutExperience
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = () => {
    const bmr = calculateBMR(formData.weight, formData.height, formData.age, formData.gender);
    const tdee = calculateTDEE(bmr, formData.activityLevel);
    const recommendedCalories = getRecommendedCalories(tdee, formData.fitnessGoal);
    const targets = calculateMacrosFromCalories(recommendedCalories, formData.weight);

    setProfile({
      ...formData,
      workoutConsistencyStreak: 0,
      useManualCalories: false,
      manualCalorieTarget: recommendedCalories,
      targets,
      theme: 'auto'
    });
  };

  const handleNumericChange = (field: string, value: string) => {
    const parsed = parseInt(value);
    setFormData(p => ({ ...p, [field]: isNaN(parsed) ? 0 : parsed }));
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background gradient-bg">
      <div className="w-full max-w-md space-y-6 animate-fade-in">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-headline font-bold">FitCoach AI</h1>
          <p className="text-muted-foreground">Let's build your personalized fitness plan</p>
        </div>

        {step === 1 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-headline">Basics</CardTitle>
              <CardDescription>Tell us who you are</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input 
                  value={formData.name} 
                  onChange={e => setFormData(p => ({...p, name: e.target.value}))} 
                  placeholder="John Doe" 
                  className="bg-secondary/50"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input 
                    type="number" 
                    value={formData.age || ''} 
                    onChange={e => handleNumericChange('age', e.target.value)} 
                    className="bg-secondary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={formData.gender} onValueChange={v => setFormData(p => ({...p, gender: v as any}))}>
                    <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
                    <SelectContent className="glass-card">
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={nextStep} className="w-full h-12 premium-btn rounded-2xl" disabled={!formData.name}>
                Next <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-headline">Physique</CardTitle>
              <CardDescription>Enter your body measurements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input 
                    type="number" 
                    value={formData.height || ''} 
                    onChange={e => handleNumericChange('height', e.target.value)} 
                    className="bg-secondary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input 
                    type="number" 
                    value={formData.weight || ''} 
                    onChange={e => handleNumericChange('weight', e.target.value)} 
                    className="bg-secondary/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Activity Level</Label>
                <Select value={formData.activityLevel} onValueChange={v => setFormData(p => ({...p, activityLevel: v as any}))}>
                  <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
                  <SelectContent className="glass-card">
                    <SelectItem value="sedentary">Sedentary (Office job)</SelectItem>
                    <SelectItem value="moderate">Moderate (Gym 3-5x/week)</SelectItem>
                    <SelectItem value="active">Active (Physical job + Gym)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={prevStep} className="w-1/2 h-12 rounded-2xl">
                  <ArrowLeft className="mr-2 w-4 h-4" /> Back
                </Button>
                <Button onClick={nextStep} className="w-1/2 h-12 premium-btn rounded-2xl">
                  Next <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-headline">Goals</CardTitle>
              <CardDescription>What do you want to achieve?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Fitness Goal</Label>
                <Select value={formData.fitnessGoal} onValueChange={v => setFormData(p => ({...p, fitnessGoal: v as any}))}>
                  <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
                  <SelectContent className="glass-card">
                    <SelectItem value="fat_loss">Fat Loss (Cut)</SelectItem>
                    <SelectItem value="maintain_weight">Maintain Weight</SelectItem>
                    <SelectItem value="lean_bulk">Lean Bulk</SelectItem>
                    <SelectItem value="muscle_gain">Maximum Gain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Workout Experience</Label>
                <Select value={formData.workoutExperience} onValueChange={v => setFormData(p => ({...p, workoutExperience: v as any}))}>
                  <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
                  <SelectContent className="glass-card">
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={prevStep} className="w-1/2 h-12 rounded-2xl">
                  <ArrowLeft className="mr-2 w-4 h-4" /> Back
                </Button>
                <Button onClick={handleSubmit} className="w-1/2 h-12 bg-accent text-white premium-btn rounded-2xl">
                  Finish <Trophy className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
