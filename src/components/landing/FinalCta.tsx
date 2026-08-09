'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Zap } from 'lucide-react';
import { Button } from '../ui/Button';

export const FinalCta: React.FC = () => {
  return (
    <section className="py-20 bg-[#070709] border-b border-white/10 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#00FF66]/10 via-transparent to-cyan-500/10 pointer-events-none" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        <div className="w-12 h-12 rounded-2xl bg-[#00FF66] text-[#070709] flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(0,255,102,0.4)]">
          <Zap className="w-7 h-7 fill-current stroke-[2.5]" />
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Ready to know your EV better?
        </h2>

        <p className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto">
          Create your EV profile in 60 seconds. Unlock intelligent charger compatibility, smart trip planning, and personalized battery recommendations.
        </p>

        <div className="pt-2">
          <Link href="/signup">
            <Button variant="neon" size="lg" className="text-base px-8 py-4" rightIcon={<ArrowRight className="w-5 h-5" />}>
              Create Your EV Profile
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
