"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dumbbell, Loader2, UserCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, signInAnonymously } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function LoginScreen() {
  const auth = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setLoginError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await signInWithPopup(auth, provider);
      toast({
        title: "Welcome Back!",
        description: "Successfully signed in with Google.",
      });
    } catch (error) {
      if (error instanceof FirebaseError) {
        if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
          setIsLoading(false);
          return;
        }
        
        setLoginError("Unable to connect with Google. Try manual setup.");
        toast({
          variant: "destructive",
          title: "Sign in failed",
          description: error.message || "Please ensure popups are allowed.",
        });
      } else {
        setLoginError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnonymousSignIn = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setLoginError(null);

    try {
      await signInAnonymously(auth);
      toast({
        title: "Guest Mode Started",
        description: "Your data will be saved to this device.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Setup failed",
        description: "Could not start manual setup.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-background gradient-bg relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px]" />

      <div className="w-full max-w-md space-y-10 animate-fade-in z-10">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-primary blur-2xl opacity-40 animate-pulse" />
            <div className="relative w-24 h-24 rounded-[2rem] bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl shadow-primary/20 transform rotate-6 hover:rotate-0 transition-transform duration-500">
              <Dumbbell className="w-12 h-12 text-white -rotate-6" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-5xl font-headline font-bold text-white tracking-tight leading-tight">FitCoach AI</h1>
            <p className="text-lg text-muted-foreground/80 font-medium">Elevate your performance with intelligence</p>
          </div>
        </div>

        <Card className="glass-card border-white/10 overflow-hidden relative group">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="pt-10 pb-6 text-center">
            <CardTitle className="text-2xl font-headline font-bold">Welcome</CardTitle>
            <CardDescription className="text-base">Start your transformation journey today</CardDescription>
          </CardHeader>
          <CardContent className="pb-10 px-8 space-y-6">
            {loginError && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 rounded-xl">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="font-bold">Login Issue</AlertTitle>
                <AlertDescription className="text-sm">
                  {loginError}
                </AlertDescription>
              </Alert>
            )}

            <Button 
              onClick={handleGoogleSignIn} 
              disabled={isLoading}
              className="w-full h-14 bg-white text-black hover:bg-neutral-100 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 premium-btn shadow-lg"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <svg className="w-6 h-6" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                <span className="bg-transparent px-4 text-muted-foreground">OR</span>
              </div>
            </div>

            <Button 
              onClick={handleAnonymousSignIn}
              disabled={isLoading}
              variant="outline"
              className="w-full h-14 rounded-2xl border-white/10 hover:bg-white/5 font-bold transition-all flex items-center justify-center gap-3 premium-btn"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <UserCircle2 className="w-6 h-6" />
                  Continue as Guest
                </>
              )}
            </Button>

            <div className="pt-4 flex items-center justify-center gap-2 text-primary">
              <Sparkles className="w-3 h-3" />
              <p className="text-[11px] font-bold uppercase tracking-tighter opacity-80">
                Join 10k+ athletes today
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
