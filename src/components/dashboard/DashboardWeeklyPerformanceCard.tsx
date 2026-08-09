'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EVPerformanceRecord, EVVehicle } from '@/lib/types';
import { calculatePeriodAnalytics } from '@/lib/services/ev-intelligence-engine';
import {
  Activity,
  BarChart3,
  Calendar,
  Zap,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface DashboardWeeklyPerformanceCardProps {
  records: EVPerformanceRecord[];
  activeVehicle?: EVVehicle | null;
}

export const DashboardWeeklyPerformanceCard: React.FC<DashboardWeeklyPerformanceCardProps> = ({
  records,
  activeVehicle = null,
}) => {
  const [timeframe, setTimeframe] = useState<'7d' | '30d'>('7d');

  const periodAnalytics = useMemo(() => {
    return calculatePeriodAnalytics(records, activeVehicle, timeframe);
  }, [records, activeVehicle, timeframe]);

  // Generate daily bars for chart
  const chartBars = useMemo(() => {
    const count = timeframe === '7d' ? 7 : 14;
    const daysArray: { label: string; distance: number; dateStr: string }[] = [];

    const targetVehicleRecords = activeVehicle
      ? records.filter((r) => r.vehicleId === activeVehicle.id && !r.isOutlier)
      : records;

    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString([], { weekday: 'short' });

      const dayDistance = targetVehicleRecords
        .filter((r) => r.recordDate === dateStr)
        .reduce((acc, r) => acc + (r.distanceKm || 0), 0);

      daysArray.push({
        label: dayLabel,
        distance: dayDistance,
        dateStr,
      });
    }

    const maxDist = Math.max(10, ...daysArray.map((d) => d.distance));
    return { daysArray, maxDist };
  }, [records, activeVehicle, timeframe]);

  const hasData = periodAnalytics.tripsCount > 0;

  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-6">
      <div>
        {/* Header & Timeframe Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">
                DRIVING TELEMETRY
              </span>
              <h3 className="text-base font-bold text-white">
                {timeframe === '7d' ? 'Your Weekly EV Summary' : '30-Day EV Performance'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {periodAnalytics.efficiencyChangePercent !== null && (
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  periodAnalytics.efficiencyChangePercent >= 0
                    ? 'bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/20'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}
              >
                {periodAnalytics.efficiencyChangePercent >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {periodAnalytics.efficiencyChangePercent >= 0 ? '+' : ''}
                {periodAnalytics.efficiencyChangePercent}% vs prior period
              </span>
            )}

            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setTimeframe('7d')}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  timeframe === '7d'
                    ? 'bg-[#00FF66] text-[#070709] shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('30d')}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  timeframe === '30d'
                    ? 'bg-[#00FF66] text-[#070709] shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>
        </div>

        {/* 4 Performance Metric Cards */}
        {hasData ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div className="p-3.5 rounded-2xl bg-[#12121A] border border-white/10">
              <span className="text-[10px] font-mono text-gray-400 uppercase block">Distance</span>
              <span className="text-xl font-extrabold text-white font-mono">
                {periodAnalytics.distanceKm} <span className="text-xs text-gray-400 font-normal">km</span>
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#12121A] border border-white/10">
              <span className="text-[10px] font-mono text-gray-400 uppercase block">Trips</span>
              <span className="text-xl font-extrabold text-white font-mono">
                {periodAnalytics.tripsCount}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#12121A] border border-white/10">
              <span className="text-[10px] font-mono text-gray-400 uppercase block">Avg Efficiency</span>
              <span className="text-xl font-extrabold text-[#00FF66] font-mono">
                {periodAnalytics.avgEfficiencyKmPerPercent
                  ? `${periodAnalytics.avgEfficiencyKmPerPercent} km/%`
                  : '--'}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#12121A] border border-white/10">
              <span className="text-[10px] font-mono text-gray-400 uppercase block">Battery Used</span>
              <span className="text-xl font-extrabold text-cyan-400 font-mono">
                {periodAnalytics.totalBatteryUsedPercent}%
              </span>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[#12121A] border border-white/10 text-center space-y-2 mb-5">
            <BarChart3 className="w-6 h-6 text-gray-500 mx-auto" />
            <h4 className="text-sm font-bold text-white">Keep recording trips to see your performance here</h4>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Add your weekly or daily drive records in EV Health to populate real telemetry and consumption charts.
            </p>
          </div>
        )}

        {/* Clean Responsive Visual Chart */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span className="text-[10px] font-mono uppercase tracking-wider">
              Daily Distance Log ({timeframe === '7d' ? 'Past 7 Days' : 'Past 14 Days'})
            </span>
            <span className="text-[10px] font-mono text-[#00FF66]">
              Peak: {chartBars.maxDist} km
            </span>
          </div>

          <div className="h-28 flex items-end justify-between gap-1 sm:gap-2 p-3 rounded-2xl bg-[#12121A] border border-white/10">
            {chartBars.daysArray.map((bar, idx) => {
              const heightPct = Math.max(8, Math.round((bar.distance / chartBars.maxDist) * 100));
              const barHasData = bar.distance > 0;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -translate-y-9 px-2 py-1 rounded bg-[#070709] border border-white/20 text-[9px] font-mono text-[#00FF66] pointer-events-none z-20 whitespace-nowrap shadow-xl">
                    {bar.distance} km on {bar.label}
                  </div>

                  <div
                    className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 ${
                      barHasData
                        ? 'bg-gradient-to-t from-emerald-500 to-[#00FF66] group-hover:brightness-125 shadow-[0_0_8px_rgba(0,255,102,0.3)]'
                        : 'bg-white/5 group-hover:bg-white/10'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[9px] font-mono text-gray-500 group-hover:text-white">
                    {bar.label.slice(0, 2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 font-mono">
          {periodAnalytics.bestTripEfficiencyKmPerPercent
            ? `Best Trip: ${periodAnalytics.bestTripEfficiencyKmPerPercent} km/%`
            : 'Empirical Data Store'}
        </span>
        <Link href="/dashboard/health">
          <Button variant="neon" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Record Drive in EV Health
          </Button>
        </Link>
      </div>
    </Card>
  );
};
