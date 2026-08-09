'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Bot, Sparkles, ArrowRight, Zap, ChevronRight } from 'lucide-react';
import { useEV } from '@/lib/context/ev-context';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';

export const AiAssistantPreviewCard: React.FC = () => {
  const { activeVehicle } = useEV();
  const isBike = isTwoWheeler(activeVehicle);

  const prompts = isBike
    ? [
        'How long to charge 20% to 80% on 15 kW DC fast charger?',
        'Can I charge safely at a hotel 15A socket overnight?',
        'What is my estimated real-world range with a pillion rider?',
      ]
    : [
        'How long to charge 20% to 80% on a 50 kW charger?',
        'What is my real highway range with AC on at 100 km/h?',
        'Why does DC fast charging slow down after 80%?',
      ];

  return (
    <Card className="p-5 sm:p-6 bg-[#0D0D14] border-white/10 relative flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#00FF66] uppercase tracking-widest block font-bold">
                SMART CHARGING COPILOT
              </span>
              <h3 className="text-sm font-bold text-white">Ask ChargeGoh AI</h3>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#00FF66]/10 text-[#00FF66] text-[10px] font-mono font-bold">
            VEHICLE SYNCED
          </span>
        </div>

        <p className="text-xs text-gray-400 mb-3">
          Instant charging curve physics grounded in your{' '}
          <strong className="text-white">
            {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'EV'}
          </strong>{' '}
          specifications:
        </p>

        <div className="space-y-2">
          {prompts.map((prompt, idx) => (
            <Link
              key={idx}
              href="/dashboard/ai-assistant"
              className="w-full p-2.5 rounded-xl border border-white/10 bg-white/5 hover:border-[#00FF66]/40 hover:bg-[#00FF66]/10 text-gray-300 hover:text-white transition-all text-xs flex items-center justify-between group"
            >
              <span className="truncate">&quot;{prompt}&quot;</span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-500 group-hover:text-[#00FF66] shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-white/10">
        <Link
          href="/dashboard/ai-assistant"
          className="w-full py-2.5 rounded-xl bg-[#00FF66] text-[#070709] font-bold text-xs hover:bg-[#00E55C] transition-colors flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Launch AI Copilot</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
};
