'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { EVVehicle } from '@/lib/types';
import { Battery, Zap, AlertTriangle, Sparkles, ShieldCheck } from 'lucide-react';

interface DashboardBatteryCardProps {
  activeVehicle: EVVehicle | null;
  currentBattery: number;
  onBatteryChange?: (pct: number) => void;
  estimatedRangeKm: number | null;
  isEmpiricalRange: boolean;
}

export const DashboardBatteryCard: React.FC<DashboardBatteryCardProps> = ({
  activeVehicle,
  currentBattery,
  onBatteryChange,
  estimatedRangeKm,
  isEmpiricalRange,
}) => {
  // Sensible Battery Status Tier
  const getBatteryStatus = (pct: number) => {
    if (pct >= 70) return { label: 'HIGH', variant: 'compatible' as const, color: 'text-[#00FF66]', border: 'border-[#00FF66]/30' };
    if (pct >= 35) return { label: 'MODERATE', variant: 'neon' as const, color: 'text-cyan-400', border: 'border-cyan-500/30' };
    if (pct >= 15) return { label: 'LOW', variant: 'partial' as const, color: 'text-amber-400', border: 'border-amber-500/30' };
    return { label: 'VERY LOW', variant: 'incompatible' as const, color: 'text-red-400', border: 'border-red-500/30' };
  };

  const status = getBatteryStatus(currentBattery);
  const factoryRange = activeVehicle?.claimedRangeKm || 300;
  const rangeToShow = estimatedRangeKm ?? Math.round((currentBattery / 100) * factoryRange);

  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-6">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <Battery className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">
                STATE OF CHARGE
              </span>
              <h3 className="text-base font-bold text-white">Current Battery Level</h3>
            </div>
          </div>
          <Badge variant={status.variant} size="sm">
            {status.label} CHARGE
          </Badge>
        </div>

        {/* Large Battery Display & Remaining Range */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-2xl bg-[#12121A] border border-white/10 my-2">
          {/* Left: SoC Number */}
          <div className="sm:col-span-5 text-center sm:text-left">
            <span className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight">
              {currentBattery}<span className="text-2xl text-[#00FF66] font-semibold">%</span>
            </span>
            <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
              Usable SoC
            </span>
          </div>

          {/* Right: Estimated Range */}
          <div className="sm:col-span-7 sm:border-l border-white/10 sm:pl-4 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
              Estimated Range
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              ~{rangeToShow} <span className="text-xs text-[#00FF66] font-normal">km</span>
            </div>
            <p className="text-[10px] text-gray-400 leading-tight">
              {isEmpiricalRange
                ? 'Calculated from your verified driving history logs'
                : 'Calculated from factory vehicle specifications'}
            </p>
          </div>
        </div>

        {/* Interactive Battery Slider */}
        {onBatteryChange && (
          <div className="space-y-2 mt-4">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Adjust live battery simulation:</span>
              <span className="font-mono text-white font-bold">{currentBattery}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="1"
              value={currentBattery}
              onChange={(e) => onBatteryChange(Number(e.target.value))}
              className="w-full accent-[#00FF66] bg-white/10 rounded-lg cursor-pointer h-2"
            />
            <div className="flex items-center justify-between gap-1 pt-1">
              {[20, 50, 75, 100].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onBatteryChange(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-medium transition-all ${
                    currentBattery === preset
                      ? 'bg-[#00FF66] text-[#070709] font-bold'
                      : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Safety Notice: Distinct from Battery Health */}
      <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2.5 text-[11px] text-gray-400">
        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>
          This indicates current available energy (State of Charge). For empirical efficiency trends, visit <strong>EV Health</strong>.
        </span>
      </div>
    </Card>
  );
};
