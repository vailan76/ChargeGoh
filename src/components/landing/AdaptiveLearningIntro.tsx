'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { BrainCircuit, LineChart, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/Button';

export const AdaptiveLearningIntro: React.FC = () => {
  return (
    <section className="py-24 bg-[#070709] border-b border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs font-mono text-cyan-400">
              <BrainCircuit className="w-4 h-4" />
              <span>Adaptive Intelligence</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              ChargeGoh gets smarter as your EV gets to know you.
            </h2>

            <p className="text-base text-gray-400 leading-relaxed">
              Manufacturer WLTP range estimates are based on ideal test tracks. Real life includes highway speeds, AC usage, traffic, and battery age. ChargeGoh continuously learns your vehicle’s actual efficiency through your logged trips and quick weekly check-ins.
            </p>

            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <LineChart className="w-5 h-5 text-[#00FF66] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white">Real-World Range Calibration</h4>
                  <p className="text-xs text-gray-400">Calculates your true Wh/km consumption across different weather and speed profiles.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <ShieldCheck className="w-5 h-5 text-[#00FF66] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white">Battery Degradation Protection</h4>
                  <p className="text-xs text-gray-400">Monitors fast-charging ratio to keep your battery health optimized over years of ownership.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/signup">
                <Button variant="neon" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Start Building Your EV Profile
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Card className="p-6 sm:p-8 bg-[#0D0D12] border-white/15">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div>
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Real-World Learning Curve</span>
                  <h4 className="text-lg font-bold text-white">Vehicle Telemetry & Efficiency Log</h4>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#00FF66]/10 text-[#00FF66] text-xs font-mono font-semibold">
                  +14% Accuracy
                </span>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#14141C] border border-white/10 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Claimed Factory Range</span>
                    <span className="text-gray-300">453 km</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Learned Real-World Range (Highway + AC)</span>
                    <span className="text-[#00FF66] font-bold">325 km</span>
                  </div>
                  <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#00FF66] h-full rounded-full w-[72%]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Avg Efficiency</span>
                    <span className="text-white font-bold text-base">142 Wh/km</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Battery SoH</span>
                    <span className="text-white font-bold text-base">98.4%</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-cyan-300 flex items-center justify-between">
                  <span>Weekly Check-in Status:</span>
                  <span className="font-semibold text-cyan-400">Completed (Week 32)</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};
