'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Zap, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useEV } from '@/lib/context/ev-context';

export default function ForgotPasswordPage() {
  const { resetPassword } = useEV();
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    setError('');

    const res = await resetPassword(email);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setIsSubmitted(true);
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
        {!isSubmitted ? (
          <>
            <div className="text-center mb-6 space-y-1">
              <h1 className="text-2xl font-bold text-white tracking-tight">Reset Password</h1>
              <p className="text-xs text-gray-400">Enter your account email to receive reset instructions</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 text-center leading-relaxed">
                {error}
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
                required
              />

              <Button variant="neon" size="lg" type="submit" isLoading={isLoading} className="w-full mt-2">
                Send Reset Link
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#00FF66]/20 border border-[#00FF66]/40 text-[#00FF66] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Reset Link Sent</h2>
            <p className="text-xs text-gray-400 max-w-xs mx-auto">
              We have sent password reset instructions to <span className="text-white font-medium">{email}</span>.
            </p>
            <Button variant="glass" size="md" onClick={() => setIsSubmitted(false)}>
              Try another email
            </Button>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
