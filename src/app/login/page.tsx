'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Zap, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useEV } from '@/lib/context/ev-context';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useEV();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');

    const res = await login(cleanEmail, password);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      router.push('/dashboard');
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
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
          <p className="text-xs text-gray-400">Log in to access your persistent EV garage and charging intelligence</p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 leading-relaxed flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="alex@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            disabled={isLoading}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            disabled={isLoading}
            required
          />

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
                className="w-4 h-4 rounded bg-[#121218] border-white/20 text-[#00FF66] focus:ring-[#00FF66]"
              />
              <span>Remember me</span>
            </label>
            <Link href="/forgot-password" className="text-[#00FF66] hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button
            variant="neon"
            size="lg"
            type="submit"
            isLoading={isLoading}
            disabled={isLoading}
            className="w-full mt-2 font-bold"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {isLoading ? 'Logging in...' : 'Log In'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-gray-400">
          Don&apos;t have an EV profile yet?{' '}
          <Link href="/signup" className="text-[#00FF66] font-semibold hover:underline">
            Create Account & Setup EV
          </Link>
        </div>
      </Card>
    </div>
  );
}
