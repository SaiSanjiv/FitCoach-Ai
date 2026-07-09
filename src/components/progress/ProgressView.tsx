"use client"

import React, { useState } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Scale, TrendingUp, Trash2 } from 'lucide-react';

export function ProgressView() {
  const { profile, currentStreak, weightHistory, workoutLogs, addWeightEntry, resetApp } = useApp();
  const [newWeight, setNewWeight] = useState(profile?.weight || 0);

  const handleWeightSubmit = () => {
    addWeightEntry(newWeight);
  };

  const handleWeightChange = (value: string) => {
    const parsed = parseFloat(value);
    setNewWeight(isNaN(parsed) ? 0 : parsed);
  };

  const chartData = [...weightHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-headline font-bold">Progress</h2>
        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => {
          if (confirm('Are you sure you want to reset all data?')) resetApp();
        }}>
          <Trash2 className="w-4 h-4 mr-1" /> Reset
        </Button>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Scale className="w-4 h-4 text-primary" /> UPDATE WEIGHT
          </CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2 p-4">
          <Input 
            type="number" 
            value={newWeight || ''} 
            onChange={e => handleWeightChange(e.target.value)} 
            className="flex-1"
          />
          <Button onClick={handleWeightSubmit}>Log Weight</Button>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-accent" /> WEIGHT TREND
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[200px] w-full pt-0">
          {chartData.length < 2 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground italic">
              Log at least 2 entries to see the chart
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                <XAxis 
                  dataKey="date" 
                  hide={true} 
                />
                <YAxis 
                  domain={['dataMin - 2', 'dataMax + 2']} 
                  hide={true}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E0036', border: '1px solid #4B0082', borderRadius: '8px' }}
                  labelStyle={{ display: 'none' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="hsl(var(--accent))" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: 'hsl(var(--accent))' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">STATS SUMMARY</h3>
        <div className="grid grid-cols-2 gap-4">
          <Card className="glass-card p-4 space-y-1">
            <p className="text-xs text-muted-foreground">WORKOUTS</p>
            <p className="text-2xl font-headline font-bold">{workoutLogs.length}</p>
          </Card>
          <Card className="glass-card p-4 space-y-1">
            <p className="text-xs text-muted-foreground">STREAK</p>
            <p className="text-2xl font-headline font-bold">{currentStreak} Days</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
