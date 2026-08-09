'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EVVehicle, EVHealthSummary } from '@/lib/types';
import { RankedStation } from '@/lib/services/smart-discovery-engine';
import { buildEVIntelligenceSummary } from '@/lib/services/ev-intelligence-engine';
import { useEV } from '@/lib/context/ev-context';
import {
  Bot,
  Sparkles,
  ArrowRight,
  Zap,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';

interface DashboardAiInsightCardProps {
  activeVehicle: EVVehicle | null;
  currentBattery: number;
  estimatedRangeKm: number | null;
  healthSummary: EVHealthSummary;
  bestStation: RankedStation | null;
  onSelectPrompt?: (prompt: string) => void;
}

export const DashboardAiInsightCard: React.FC<DashboardAiInsightCardProps> = ({
  activeVehicle,
  currentBattery,
  estimatedRangeKm,
  healthSummary,
  bestStation,
  onSelectPrompt,
}) => {
  const { performanceRecords, favoriteChargers, personalizedInsightsEnabled } = useEV();

  const intelligence = useMemo(() => {
    return buildEVIntelligenceSummary(
      activeVehicle,
      performanceRecords,
      currentBattery,
      favoriteChargers,
      personalizedInsightsEnabled
    );
  }, [activeVehicle, performanceRecords, currentBattery, favoriteChargers, personalizedInsightsEnabled]);

  const suggestedPrompts = [
    'What is my current range?',
    'Should I charge now?',
    'Which charger is best for me?',
    'Explain my recent performance',
    'Can I reach my next trip?',
  ];

  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-5">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#00FF66] uppercase tracking-widest block font-bold">
                GROUNDED EV COPILOT
              </span>
              <h3 className="text-base font-bold text-white">ChargeGoh AI Insight</h3>
            </div>
          </div>
          <Badge variant="neon" size="sm">
            AI SYNCED
          </Badge>
        </div>

        {/* Dynamic Grounded Insight Banner */}
        <div className="p-4 rounded-2xl bg-[#12121A] border border-[#00FF66]/20 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#00FF66]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PERSONALIZED EV INSIGHT</span>
          </div>
          <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
            &ldquo;{intelligence.dailyInsight}&rdquo;
          </p>
        </div>

        {/* Suggested Quick Question Chips */}
        <div className="space-y-2 mt-4">
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
            Ask ChargeGoh AI:
          </span>
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt, idx) => (
              <Link
                key={idx}
                href={`/dashboard/ai-assistant?prompt=${encodeURIComponent(prompt)}`}
                className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300 hover:text-white hover:border-[#00FF66]/40 hover:bg-[#00FF66]/5 transition-all flex items-center gap-1.5 group"
              >
                <span>{prompt}</span>
                <ChevronRight className="w-3 h-3 text-gray-500 group-hover:text-[#00FF66] transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 font-mono">
          Model: ChargeGoh Copilot Engine
        </span>
        <Link href="/dashboard/ai-assistant">
          <Button variant="neon" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Open ChargeGoh AI
          </Button>
        </Link>
      </div>
    </Card>
  );
};
