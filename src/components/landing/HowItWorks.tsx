'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Car, Search, Navigation, BrainCircuit } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      icon: <Car className="w-6 h-6 text-[#00FF66]" />,
      title: 'Add Your EV',
      description:
        'Register your vehicle once with model, battery size (kWh), connector type (CCS2/NACS), and maximum AC/DC charging speeds.',
    },
    {
      step: '02',
      icon: <Search className="w-6 h-6 text-[#00FF66]" />,
      title: 'Find Compatible Chargers',
      description:
        'ChargeGoh automatically filters out incompatible plugs, showing only stations that fit your port and maximize charging speed.',
    },
    {
      step: '03',
      icon: <Navigation className="w-6 h-6 text-[#00FF66]" />,
      title: 'Plan Your Journey',
      description:
        'Enter your destination and starting SoC %. Receive exact charging stop recommendations with duration and cost estimates.',
    },
    {
      step: '04',
      icon: <BrainCircuit className="w-6 h-6 text-cyan-400" />,
      title: 'Let ChargeGoh Learn',
      description:
        'Log real-world trips or quick weekly check-ins. ChargeGoh adapts to your real-world driving efficiency over time.',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#0A0A0E] border-b border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono text-[#00FF66] tracking-widest uppercase">Simple 4-Step Experience</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">How ChargeGoh Works</h2>
          <p className="text-gray-400 text-sm">
            Set up your EV once. Enjoy personalized charging intelligence everywhere you drive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((item, idx) => (
            <Card key={idx} className="relative flex flex-col justify-between p-6 glass-card-hover">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-3xl font-extrabold font-mono text-white/20">{item.step}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
