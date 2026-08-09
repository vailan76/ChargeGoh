'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Zap, Mail, Lock, User, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useEV } from '@/lib/context/ev-context';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useEV();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setIsLoading(true);
    setError('');
    setInfoMsg('');

    const res = await signup(name, email, password);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.requiresEmailConfirmation) {
      setInfoMsg('Account created! If your Supabase project requires email confirmation, please check your inbox.');
      setTimeout(() => {
        router.push('/onboarding');
      }, 1500);
    } else {
      router.push('/onboarding');
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#00FF66]/10 blur-[100px] rounded-full pointer-events-none" />

      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div className="w-10 h-10 rounded-xl bg-[#00FF66] text-[#070709] flex items-center justify-center font-bold shadow-[0_0_20px_rgba(0,255,102,0.3)]">
          <Zap className="w-6 h-6 fill-current stroke-[2.5]" />
        </div>
        <span className="text-2xl font-bold tracking-tight text-white">
          Charge<span className="text-[#00FF66]">Goh</span>
        </span>
      </Link>

      <Card className="w-full max-w-md p-8 bg-[#0D0D12] border-white/15 shadow-2xl relative z-10">
        <div className="text-center mb-6 space-y-1">
          <h1 className="text-2xl font-bold text-white tracking-tight">Create ChargeGoh Account</h1>
          <p className="text-sm text-gray-400 mt-1">Start intelligent EV management and charger discovery.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 text-center leading-relaxed">
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/30 text-xs text-[#00FF66] text-center leading-relaxed flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="Alex Vance"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="alex@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-gray-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0" />
            <span>Your credentials and EV data are securely encrypted.</span>
          </div>

          <Button variant="neon" size="lg" type="submit" isLoading={isLoading} className="w-full mt-2" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Create Account & Continue to EV Setup
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-gray-400">
          Already have an account?{' '}
          <Link href="/login" className="text-[#00FF66] font-semibold hover:underline">
            Log In
          </Link>
        </div>
      </Card>
    </div>
  );
}
