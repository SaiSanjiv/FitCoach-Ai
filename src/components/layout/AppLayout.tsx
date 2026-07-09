"use client"

import React, { useState } from 'react';
import { useApp } from '@/app/context/AppContext';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { DietTracker } from '@/components/diet/DietTracker';
import { WorkoutTracker } from '@/components/workout/WorkoutTracker';
import { ProgressView } from '@/components/progress/ProgressView';
import { LoginScreen } from '@/components/auth/LoginScreen';
import { Home, Utensils, Dumbbell, LineChart, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

type Tab = 'dashboard' | 'diet' | 'workout' | 'progress';

export function AppLayout() {
  const { user, isUserLoading } = useUser();
  const { profile, isLoading: isDataLoading } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  if (isUserLoading || (user && isDataLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-primary gradient-bg">
        <div className="relative">
          <div className="absolute inset-0 blur-2xl bg-primary opacity-20 animate-pulse" />
          <Loader2 className="w-12 h-12 animate-spin relative z-10" />
        </div>
        <p className="mt-6 text-sm font-bold tracking-[0.2em] uppercase opacity-60 animate-pulse">Syncing Cloud</p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (!profile) {
    return <OnboardingFlow />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background gradient-bg max-w-md mx-auto relative overflow-x-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border-x border-white/5">
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'diet' && <DietTracker />}
        {activeTab === 'workout' && <WorkoutTracker />}
        {activeTab === 'progress' && <ProgressView />}
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[360px] glass-card rounded-[2.5rem] flex justify-around items-center p-2 z-50 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        <NavItem 
          icon={<Home className="w-5 h-5" />} 
          label="Home" 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
        />
        <NavItem 
          icon={<Utensils className="w-5 h-5" />} 
          label="Diet" 
          active={activeTab === 'diet'} 
          onClick={() => setActiveTab('diet')} 
        />
        <NavItem 
          icon={<Dumbbell className="w-5 h-5" />} 
          label="Gym" 
          active={activeTab === 'workout'} 
          onClick={() => setActiveTab('workout')} 
        />
        <NavItem 
          icon={<LineChart className="w-5 h-5" />} 
          label="Stats" 
          active={activeTab === 'progress'} 
          onClick={() => setActiveTab('progress')} 
        />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center justify-center w-16 h-16 rounded-full transition-all duration-300 gap-1",
        active ? "text-primary scale-110" : "text-muted-foreground/60 hover:text-muted-foreground"
      )}
    >
      {active && (
        <div className="absolute inset-0 bg-primary/10 rounded-full blur-lg animate-pulse" />
      )}
      <div className={cn("relative z-10 p-2 rounded-xl transition-all", active ? "bg-primary/20 text-primary" : "bg-transparent")}>
        {icon}
      </div>
      <span className="text-[9px] font-black uppercase tracking-tighter relative z-10">{label}</span>
    </button>
  );
}