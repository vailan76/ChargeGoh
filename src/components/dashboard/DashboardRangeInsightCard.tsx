'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EVVehicle, EVHealthSummary, EVPerformanceRecord } from '@/lib/types';
import { calculatePersonalizedRangeIntelligence } from '@/lib/services/ev-intelligence-engine';
import { useEV } from '@/lib/context/ev-context';
import {
  Compass,
  LineChart,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Info,
  ShieldAlert,
} from 'lucide-react';

interface DashboardRangeInsightCardProps {
  activeVehicle: EVVehicle | null;
  currentBattery: number;
  healthSummary: EVHealthSummary;
  estimatedRangeKm: number | null;
  safeBufferKm: number;
}

export const DashboardRangeInsightCard: React.FC<DashboardRangeInsightCardProps> = ({
  activeVehicle,
  currentBattery,
  healthSummary,
  estimatedRangeKm,
  safeBufferKm,
}) => {
  const { performanceRecords, personalizedInsightsEnabled } = useEV();

  const rangeIntel = calculatePersonalizedRangeIntelligence(
    activeVehicle,
    performanceRecords,
    currentBattery,
    personalizedInsightsEnabled
  );

  const isPersonalized = rangeIntel.isPersonalizedEstimate;

  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-5">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                RANGE INTELLIGENCE
              </span>
              <h3 className="text-base font-bold text-white">Personalized Range Insight</h3>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge
              variant={
                rangeIntel.confidenceScore === 'High'
                  ? 'neon'
                  : rangeIntel.confidenceScore === 'Medium'
                  ? 'compatible'
                  : 'neutral'
              }
              size="sm"
            >
              {rangeIntel.confidenceScore} Confidence
            </Badge>
          </div>
        </div>

        {isPersonalized ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#12121A] border border-white/10">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] font-mono text-gray-400 uppercase block">Learned Range</span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/5 text-gray-400">
                    ESTIMATE
                  </span>
                </div>
                <span className="text-2xl font-black text-white font-mono">
                  ~{rangeIntel.personalizedRangeKm} <span className="text-xs text-[#00FF66] font-normal">km</span>
                </span>
                <span className="text-[10px] text-gray-400 block mt-0.5 font-mono">At {currentBattery}% SoC</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#12121A] border border-white/10">
                <span className="text-[10px] font-mono text-gray-400 uppercase block">Stability Spread</span>
                <span className="text-xl font-black text-cyan-400 font-mono">
                  {rangeIntel.stabilitySpread
                    ? `${rangeIntel.stabilitySpread.minKmPerPercent}–${rangeIntel.stabilitySpread.maxKmPerPercent}`
                    : `${healthSummary.avgDistancePerPercent || '--'}`}
                  <span className="text-xs text-gray-400 font-normal"> km/%</span>
                </span>
                <span className="text-[10px] text-gray-400 block mt-0.5 font-mono">
                  Observed Variance
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1.5 text-xs text-gray-300">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">75% Safe Highway Buffer:</span>
                <span className="text-white font-mono font-bold">~{rangeIntel.safePlanningBufferKm} km</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed pt-1 border-t border-white/5">
                💡 {rangeIntel.confidenceReason}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#12121A] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">Standard Baseline Range:</span>
              <span className="text-xl font-bold text-white font-mono">~{rangeIntel.personalizedRangeKm} km</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              {rangeIntel.confidenceReason} Record regular trips in <strong>EV Health</strong> to train your personalized efficiency curve.
            </p>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] font-mono text-gray-400">
          Source: {rangeIntel.sourceAttribution}
        </span>
        <Link href="/dashboard/health">
          <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
            EV Health Logs
          </Button>
        </Link>
      </div>
    </Card>
  );
};
