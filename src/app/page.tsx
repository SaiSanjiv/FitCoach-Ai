"use client"

import { AppProvider } from '@/app/context/AppContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Toaster } from '@/components/ui/toaster';

export default function Home() {
  return (
    <AppProvider>
      <AppLayout />
      <Toaster />
    </AppProvider>
  );
}