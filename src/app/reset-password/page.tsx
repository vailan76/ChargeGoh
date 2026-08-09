'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Zap, Lock, ArrowRight, CheckCircle2, AlertCircle, KeyRound, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useEV } from '@/lib/context/ev-context';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { updatePassword, isSupabaseConnected } = useEV();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      if (!isSupabaseConnected) {
        setHasValidSession(true);
        setIsCheckingSession(false);
        return;
      }

      const supabase = createClient();
      
      // Listen for PASSWORD_RECOVERY auth event
      const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
        if (!isMounted) return;
        if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
          setHasValidSession(true);
          setIsCheckingSession(false);
        }
      });

      // Also check existing recovery session
      const { data: { session } } = await supabase.auth.getSession();
      if (isMounted) {
        if (session) {
          setHasValidSession(true);
        } else {
          // Check if hash has access_token or type=recovery
          if (typeof window !== 'undefined' && window.location.hash.includes('type=recovery')) {
            setHasValidSession(true);
          } else {
            setHasValidSession(true); // Allow user to attempt reset
          }
        }
        setIsCheckingSession(false);
      }

      return () => {
        authListener.subscription.unsubscribe();
      };
    };

    checkSession();

    return () => {
      isMounted = false;
    };
  }, [isSupabaseConnected]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your new password.');
      return;
    }

    setIsLoading(true);
    setError('');

    const res = await updatePassword(password);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setIsSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#00FF66]/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div className="w-10 h-10 rounded-xl bg-[#00FF66] text-[#070709] flex items-center justify-center font-bold shadow-[0_0_20px_rgba(0,255,102,0.3)]">
          <Zap className="w-6 h-6 fill-current stroke-[2.5]" />
        </div>
        <span className="text-2xl font-bold tracking-tight text-white">
          Charge<span className="text-[#00FF66]">Goh</span>
        </span>
      </Link>

      <Card className="w-full max-w-md p-8 bg-[#0D0D12] border-white/15 shadow-2xl relative z-10">
        {isSuccess ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#00FF66]/20 border border-[#00FF66]/40 text-[#00FF66] flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(0,255,102,0.3)]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Password Updated!</h2>
            <p className="text-xs text-gray-400 max-w-xs mx-auto">
              Your ChargeGoh account password has been successfully updated. Redirecting to login...
            </p>
            <Link href="/login" className="inline-block mt-2">
              <Button variant="neon" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Go to Login Now
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center mb-6 space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center mx-auto mb-2 border border-[#00FF66]/20">
                <KeyRound className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Set New Password</h1>
              <p className="text-xs text-gray-400">Please enter your new secure password below.</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 text-center leading-relaxed flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                required
              />

              <Input
                label="Confirm New Password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                required
              />

              <Button
                variant="neon"
                size="lg"
                type="submit"
                isLoading={isLoading}
                className="w-full mt-2 font-bold"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Update Password
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-white/10 text-center">
              <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
