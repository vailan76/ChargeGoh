'use client';

import React from 'react';
import { Card } from '../ui/Card';
import {
  Car,
  Activity,
  MapPin,
  Compass,
  History,
  BrainCircuit,
  CalendarCheck,
  Bot,
} from 'lucide-react';

export const CoreFeaturesGrid: React.FC = () => {
  const features = [
    {
      icon: <Car className="w-5 h-5 text-[#00FF66]" />,
      title: 'My EV Garage',
      desc: 'Store multiple vehicles with exact specs, custom nicknames, battery kWh, and connector configurations.',
    },
    {
      icon: <Activity className="w-5 h-5 text-cyan-400" />,
      title: 'EV Health & Degradation',
      desc: 'Track estimated battery degradation, charge cycle history, and temperature trends.',
    },
    {
      icon: <MapPin className="w-5 h-5 text-[#00FF66]" />,
      title: 'Smart Charger Finder',
      desc: 'Filter stations automatically based on plug type, max kW rate, pricing, and live compatibility.',
    },
    {
      icon: <Compass className="w-5 h-5 text-[#00FF66]" />,
      title: 'Smart Trip Planner',
      desc: 'Calculate optimal highway charging stops with projected arrival battery SoC and total charging cost.',
    },
    {
      icon: <History className="w-5 h-5 text-[#00FF66]" />,
      title: 'Charging History & Cost',
      desc: 'Log past sessions to monitor total kWh consumed, money spent, and average cost per kilometer.',
    },
    {
      icon: <BrainCircuit className="w-5 h-5 text-cyan-400" />,
      title: 'Adaptive EV Learning',
      desc: 'System learns your actual driving efficiency over time rather than relying only on factory WLTP claims.',
    },
    {
      icon: <CalendarCheck className="w-5 h-5 text-[#00FF66]" />,
      title: 'Weekly EV Check-In',
      desc: 'Quick 30-second weekly prompt to log distance and charging experience to build vehicle performance history.',
    },
    {
      icon: <Bot className="w-5 h-5 text-cyan-400" />,
      title: 'AI EV Assistant',
      desc: 'Ask contextual questions about range, charging speed, and cost calculations powered by your EV context.',
    },
  ];

  return (
    <section id="features" className="py-24 bg-[#070709] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono text-[#00FF66] tracking-widest uppercase">Comprehensive Suite</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">The Complete EV Companion</h2>
          <p className="text-gray-400 text-sm">
            Everything an EV owner needs to manage their vehicle, charge smarter, and travel with confidence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((item, idx) => (
            <Card key={idx} hoverEffect className="p-5 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-1.5">{item.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
