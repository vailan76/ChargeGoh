'use client';

import React, { useState } from 'react';
import { EVPerformanceRecord } from '@/lib/types';
import { estimateRemainingRange } from '@/lib/services/performance-engine';
import { Card } from '../ui/Card';
import { BatteryCharging, Zap, Gauge, Sparkles } from 'lucide-react';

interface CurrentBatteryEstimatorProps {
  records: EVPerformanceRecord[];
}

export const CurrentBatteryEstimator: React.FC<CurrentBatteryEstimatorProps> = ({ records }) => {
  const [currentLevel, setCurrentLevel] = useState<number>(65);

  const estimatedKm = estimateRemainingRange(currentLevel, records);

  return (
    <Card className="p-5 sm:p-6 bg-[#0D0D14] border-white/10 space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <BatteryCharging className="w-5 h-5 text-[#00FF66]" />
          <div>
            <span className="font-mono text-[10px] tracking-wider uppercase text-[#00FF66] font-bold block">
              Remaining Range Estimator
            </span>
            <h3 className="text-sm font-bold text-white">What&apos;s your battery level now?</h3>
          </div>
        </div>
        <span className="text-base font-extrabold text-[#00FF66] font-mono px-3 py-1 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/20">
          {currentLevel}%
        </span>
      </div>

      <div className="space-y-3">
        {/* Interactive Range Slider */}
        <div className="space-y-1">
          <input
            type="range"
            min="5"
            max="100"
            step="1"
            value={currentLevel}
            onChange={(e) => setCurrentLevel(Number(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00FF66]"
          />
          <div className="flex justify-between text-[10px] text-gray-500 font-mono">
            <span>5% (Reserve)</span>
            <span>50%</span>
            <span>100% (Full)</span>
          </div>
        </div>

        {/* Quick Percentage Pills */}
        <div className="flex flex-wrap gap-1.5">
          {[20, 40, 60, 80, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setCurrentLevel(pct)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                currentLevel === pct
                  ? 'bg-[#00FF66] text-[#070709] font-bold'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>

      {/* Output Display */}
      {estimatedKm !== null ? (
        <div className="p-4 rounded-2xl bg-[#00FF66]/10 border border-[#00FF66]/20 flex items-center justify-between gap-3 font-mono">
          <div>
            <span className="text-[11px] text-gray-300 block font-sans">
              Estimated remaining range:
            </span>
            <span className="text-2xl font-extrabold text-[#00FF66] tracking-tight">
              ~{estimatedKm} km
            </span>
          </div>
          <span className="text-[10px] text-gray-400 font-sans max-w-[150px] text-right">
            Calculated from your historical driving efficiency
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-400 text-center">
          Add more driving records to estimate your remaining range.
        </div>
      )}
    </Card>
  );
};
