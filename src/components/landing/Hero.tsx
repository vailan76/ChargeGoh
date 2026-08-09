'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Zap, Battery, Sparkles, CheckCircle2, Compass } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const Hero: React.FC = () => {
  return (
    <section className="relative pt-12 pb-24 overflow-hidden border-b border-white/10">
      {/* Background Neon Glow Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#00FF66]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-[#00FF66]/30 text-xs font-medium text-gray-200 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-[#00FF66] animate-pulse" />
            <span>The AI-Powered EV Companion Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
            Your EV. Your Route.{' '}
            <span className="text-[#00FF66] inline-block drop-shadow-[0_0_25px_rgba(0,255,102,0.3)]">
              Your Charge.
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-base sm:text-lg text-gray-400 leading-relaxed font-normal">
            ChargeGoh isn&apos;t just another charger map. It understands your exact vehicle specs, filters out incompatible plugs automatically, predicts real-world range, and tells you exactly where to charge next.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/signup" className="w-full sm:w-auto">
              <Button variant="neon" size="lg" className="w-full sm:w-auto text-base" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Get Started Free
              </Button>
            </Link>
            <Link href="#features" className="w-full sm:w-auto">
              <Button variant="glass" size="lg" className="w-full sm:w-auto text-base" leftIcon={<Compass className="w-5 h-5 text-gray-400" />}>
                Explore ChargeGoh
              </Button>
            </Link>
          </div>

          {/* Trust points */}
          <div className="flex items-center justify-center gap-6 pt-4 text-xs text-gray-400 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#00FF66]" />
              <span>Automatic Plug Filtering</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#00FF66]" />
              <span>Real-world EV Learning</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#00FF66]" />
              <span>No Credit Card Required</span>
            </div>
          </div>
        </div>

        {/* Futuristic Dashboard / Charger Compatibility UI Preview Card */}
        <div className="mt-16 relative max-w-5xl mx-auto">
          <div className="glass-card rounded-3xl border border-white/15 p-6 sm:p-8 shadow-2xl relative overflow-hidden group">
            {/* Header bar mockup */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-[#00FF66]/80" />
                <span className="text-xs font-mono text-gray-400 ml-2">chargegoh.app/dashboard/preview</span>
              </div>
              <Badge variant="compatible" size="sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                Auto-Filtering Active
              </Badge>
            </div>

            {/* Grid preview inside mockup */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Vehicle Status Card */}
              <div className="bg-[#121218] rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400 uppercase font-mono tracking-wider">Active Garage EV</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#00FF66]/10 text-[#00FF66] text-[10px] font-bold">ACTIVE</span>
                </div>
                <div className="my-4">
                  <h3 className="text-xl font-bold text-white">Tata Nexon EV Max</h3>
                  <p className="text-xs text-gray-400 mt-0.5">2024 • XZ+ Lux • Starlight Black</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-gray-400 block text-[10px]">Battery Pack</span>
                    <span className="text-white font-semibold">40.5 kWh</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px]">Max Fast Rate</span>
                    <span className="text-[#00FF66] font-semibold">60 kW DC</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px]">Connector</span>
                    <span className="text-white font-semibold">CCS2</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px]">Est. WLTP Range</span>
                    <span className="text-white font-semibold">453 km</span>
                  </div>
                </div>
              </div>

              {/* Station Recommendation Card */}
              <div className="bg-[#121218] rounded-2xl p-5 border border-[#00FF66]/30 flex flex-col justify-between shadow-[0_0_20px_rgba(0,255,102,0.1)]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="compatible">✓ 100% Compatible</Badge>
                    <span className="text-xs text-gray-400 font-mono">3.2 km away</span>
                  </div>
                  <h4 className="text-lg font-bold text-white">Tata Power EZ Charge</h4>
                  <p className="text-xs text-gray-400">CCS2 Plug • 60 kW DC Fast • 4 Plugs Available</p>

                  <div className="mt-4 p-3 rounded-xl bg-[#00FF66]/5 border border-[#00FF66]/20 text-xs space-y-1">
                    <div className="flex items-center justify-between text-gray-300">
                      <span>Est. Charge Time (20% → 80%):</span>
                      <span className="text-[#00FF66] font-semibold">38 Mins</span>
                    </div>
                    <div className="flex items-center justify-between text-gray-300">
                      <span>Est. Charging Cost:</span>
                      <span className="text-white font-semibold">₹486</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-[11px] text-gray-400 bg-white/5 p-2.5 rounded-lg border border-white/5">
                  <span className="text-[#00FF66] font-semibold">Why Recommended:</span> Matches your Nexon EV CCS2 plug and operates at your car&apos;s peak 60 kW DC speed ceiling.
                </div>
              </div>

              {/* AI EV Assistant Preview */}
              <div className="bg-[#121218] rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-semibold text-white">Ask ChargeGoh AI</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-gray-300">
                      &quot;Can I reach Pune with 42% battery?&quot;
                    </div>
                    <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-200 space-y-1">
                      <span className="font-semibold block text-cyan-400">AI Contextual Answer:</span>
                      <p className="text-[11px] leading-relaxed">
                        Your Nexon EV has ~130 km range at 42%. Pune is 148 km away. Stop for 12 mins at Lonavala 60 kW station.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                  <span>Context: Nexon EV Max (40.5 kWh)</span>
                  <span className="text-[#00FF66] font-mono">Live Sync</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
