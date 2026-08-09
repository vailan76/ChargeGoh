'use client';

import React from 'react';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Activity, PlusCircle, ArrowRight } from 'lucide-react';

export const EVHealthSummaryCard: React.FC = () => {
  const { activeVehicle, performanceRecords } = useEV();
  const summary = buildEVHealthSummary(performanceRecords);

  return (
    <Card className="p-5 sm:p-6 bg-[#0D0D14] border-white/10 relative overflow-hidden space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-wider uppercase text-[#00FF66] font-bold block">
              EV HEALTH
            </span>
            <h3 className="text-sm font-bold text-white">
              {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'Your EV'}
            </h3>
          </div>
        </div>

        <Link
          href="/dashboard/health"
          className="text-xs text-[#00FF66] hover:underline font-semibold inline-flex items-center gap-1"
        >
          <span>View EV Health</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {performanceRecords.length === 0 ? (
        <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center text-xs space-y-2">
          <p className="text-gray-200 font-bold">Start tracking your real-world EV performance.</p>
          <p className="text-[11px] text-gray-400 max-w-xs mx-auto">
            Record your drives to calculate real-world estimated range and efficiency.
          </p>
          <div className="pt-1">
            <Link
              href="/dashboard/health"
              className="px-4 py-2 rounded-xl bg-[#00FF66] text-[#070709] font-bold text-xs hover:bg-[#00E55C] transition-colors inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add First Record</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Estimated range</span>
            <span className="text-[#00FF66] font-extrabold text-lg">
              {summary.estimatedRangeKm ? `${summary.estimatedRangeKm} km` : 'Building...'}
            </span>
            <span className="text-[10px] text-gray-500 block">
              Based on {performanceRecords.length} record{performanceRecords.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Recent distance</span>
            <span className="text-white font-bold text-lg">
              {summary.recentDistanceKm !== null ? `${summary.recentDistanceKm} km` : '—'}
            </span>
            <span className="text-[10px] text-gray-500 block">last recorded</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Battery used</span>
            <span className="text-white font-bold text-lg">
              {summary.recentBatteryUsedPercent !== null ? `${summary.recentBatteryUsedPercent}%` : '—'}
            </span>
            <span className="text-[10px] text-gray-500 block">trip consumption</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 block uppercase">Trend</span>
            <span className="text-white font-bold text-base flex items-center gap-1 pt-0.5">
              {summary.trend === 'improving' ? '↑ Improving' : summary.trend === 'decreasing' ? '↓ Decreasing' : summary.trend === 'stable' ? '→ Stable' : 'Building'}
            </span>
            <span className="text-[10px] text-gray-500 block">performance</span>
          </div>
        </div>
      )}
    </Card>
  );
};
