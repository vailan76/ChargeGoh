'use client';

import React from 'react';
import { EVPerformanceRecord } from '@/lib/types';
import { calculateWeeklySummary } from '@/lib/services/performance-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { CalendarDays, PlusCircle, Gauge, BatteryCharging, Zap } from 'lucide-react';

interface WeeklyCheckInCardProps {
  records: EVPerformanceRecord[];
  onAddRecord: () => void;
}

export const WeeklyCheckInCard: React.FC<WeeklyCheckInCardProps> = ({
  records,
  onAddRecord,
}) => {
  const weekly = calculateWeeklySummary(records);

  return (
    <Card className="p-5 sm:p-6 bg-[#0D0D14] border-white/10 relative overflow-hidden space-y-4">
      {/* Background neon glow highlight */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#00FF66]/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-[#00FF66]" />
          <div>
            <span className="font-mono text-[10px] tracking-wider uppercase text-[#00FF66] font-bold block">
              Weekly EV Check-In
            </span>
            <h3 className="text-sm font-bold text-white">How did your EV perform this week?</h3>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onAddRecord}
          leftIcon={<PlusCircle className="w-3.5 h-3.5 text-[#00FF66]" />}
          className="shrink-0 text-xs border-white/15 hover:border-[#00FF66]"
        >
          Add This Week&apos;s Record
        </Button>
      </div>

      {weekly.tripsCount === 0 ? (
        <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center text-xs text-gray-400 space-y-1">
          <p>Your weekly summary will appear after you add your first record for this week.</p>
          <p className="text-[11px] text-gray-500">Record regular commutes to track weather & speed impact.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Total Distance</span>
            <span className="text-white font-bold text-base">{weekly.weekDistanceKm} km</span>
            <span className="text-[10px] text-gray-500 block">{weekly.tripsCount} drive(s)</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Avg Battery Used</span>
            <span className="text-white font-bold text-base">{weekly.avgBatteryUsagePercent}%</span>
            <span className="text-[10px] text-gray-500 block">per recorded trip</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Real Efficiency</span>
            <span className="text-[#00FF66] font-bold text-base">{weekly.avgDistancePerPercent} km / %</span>
            <span className="text-[10px] text-gray-500 block">weekly average</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Estimated Range</span>
            <span className="text-white font-bold text-base">
              {weekly.estimatedRangeKm ? `~${weekly.estimatedRangeKm} km` : 'Building...'}
            </span>
            <span className="text-[10px] text-gray-500 block">at 100% battery</span>
          </div>
        </div>
      )}
    </Card>
  );
};
