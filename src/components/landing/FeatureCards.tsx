'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { ShieldCheck, Compass, Sparkles, BatteryCharging } from 'lucide-react';

export const FeatureCards: React.FC = () => {
  const highlights = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#00FF66]" />,
      title: 'Automated Plug Compatibility',
      description:
        'Never get stranded with an incompatible plug again. ChargeGoh instantly filters chargers matching your EV’s exact CCS2, Type 2, or NACS connector.',
      tag: 'Zero Manual Work',
    },
    {
      icon: <BatteryCharging className="w-6 h-6 text-cyan-400" />,
      title: 'EV Health & Charge Estimator',
      description:
        'Calculate precise charging durations and costs based on your battery capacity (kWh) and your vehicle’s peak AC/DC charging speed ceiling.',
      tag: 'Smart Math',
    },
    {
      icon: <Compass className="w-6 h-6 text-[#00FF66]" />,
      title: 'Smart Trip Planner',
      description:
        'Plan long-distance routes with AI-optimized charging stops. Know your arrival battery percentage and required charging duration before you depart.',
      tag: 'Route Intelligence',
    },
    {
      icon: <Sparkles className="w-6 h-6 text-[#00FF66]" />,
      title: 'AI EV Assistant',
      description:
        'Ask real-world questions like "Can I reach Pune with 42% battery?" and get instant answers contextualized by your vehicle’s live specs.',
      tag: 'Vehicle Context',
    },
  ];

  return (
    <section className="py-20 bg-[#070709] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-xs font-mono text-[#00FF66] tracking-widest uppercase">Engineered For EV Drivers</h2>
          <p className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Designed around your specific vehicle, not generic charger lists.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item, idx) => (
            <Card key={idx} hoverEffect glowOnHover className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">{item.icon}</div>
                  <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-white/5 text-gray-400 border border-white/5">
                    {item.tag}
                  </span>
                </div>
                <CardTitle className="text-lg font-bold">{item.title}</CardTitle>
                <CardDescription className="mt-2 text-sm text-gray-400 leading-relaxed">
                  {item.description}
                </CardDescription>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
