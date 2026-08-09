'use client';

import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { SmartVehicleSearchWizard } from '@/components/onboarding/SmartVehicleSearchWizard';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col justify-between px-4 py-8 relative overflow-hidden">
      {/* Header */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#00FF66] text-[#070709] flex items-center justify-center font-bold shadow-[0_0_20px_rgba(0,255,102,0.3)]">
            <Zap className="w-5 h-5 fill-current stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Charge<span className="text-[#00FF66]">Goh</span>
          </span>
        </Link>
        <span className="text-xs text-gray-400 font-mono">Personalized EV Intelligence</span>
      </div>

      {/* Onboarding Wizard Form */}
      <main className="my-auto py-4">
        <SmartVehicleSearchWizard />
      </main>

      {/* Footer minimal info */}
      <footer className="text-center text-xs text-gray-500 py-4">
        ChargeGoh • Smart Vehicle Specification Intelligence
      </footer>
    </div>
  );
}
