'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EVVehicle } from '@/lib/types';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { calculateChargingDuration } from '@/lib/services/ai-copilot-engine';
import {
  Compass,
  Zap,
  ArrowRight,
  Clock,
  BatteryCharging,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface DashboardSmartChargingCardProps {
  activeVehicle: EVVehicle | null;
  currentBattery: number;
  estimatedRangeKm: number | null;
}

export const DashboardSmartChargingCard: React.FC<DashboardSmartChargingCardProps> = ({
  activeVehicle,
  currentBattery,
  estimatedRangeKm,
}) => {
  const isBike = isTwoWheeler(activeVehicle);
  const maxFastKw = isBike ? activeVehicle?.maxDcKw || 15 : activeVehicle?.maxDcKw || 50;

  // Calculate fast charge estimate to 80% SoC
  const chargeEst = calculateChargingDuration(
    activeVehicle,
    Math.min(79, currentBattery),
    80,
    maxFastKw
  );

  // Generate grounded smart charging recommendation
  const getRecommendation = () => {
    if (!activeVehicle) {
      return {
        status: 'NO_EV',
        headline: 'No Active EV Selected',
        description: 'Add an EV to calculate exact charging durations and timing recommendations.',
        badgeText: 'Setup Required',
        badgeVariant: 'partial' as const,
      };
    }

    if (currentBattery <= 25) {
      return {
        status: 'URGENT',
        headline: 'Charging Recommended Soon',
        description: `Your remaining buffer (~${estimatedRangeKm ?? 30} km) is low. A quick ~${chargeEst.fastPhaseMinutes} min DC charge will bring you to 80% SoC.`,
        badgeText: 'Charging Useful Soon',
        badgeVariant: 'incompatible' as const,
      };
    }

    if (currentBattery <= 65) {
      return {
        status: 'OPTIMAL',
        headline: 'Sufficient for Daily Driving',
        description: `Your current range (~${estimatedRangeKm ?? 150} km) covers standard city commutes comfortably.`,
        badgeText: 'Range Sufficient',
        badgeVariant: 'neon' as const,
      };
    }

    return {
      status: 'HIGH',
      headline: 'Full Range Available',
      description: `Battery is well-charged (~${estimatedRangeKm ?? 250} km). No immediate charging is required.`,
      badgeText: 'No Charging Needed',
      badgeVariant: 'compatible' as const,
    };
  };

  const rec = getRecommendation();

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
                SMART CHARGING PLANNER
              </span>
              <h3 className="text-base font-bold text-white">Charging Intelligence</h3>
            </div>
          </div>
          <Badge variant={rec.badgeVariant} size="sm">
            {rec.badgeText}
          </Badge>
        </div>

        <div className="space-y-2">
          <h4 className="text-lg font-bold text-white tracking-tight">
            {rec.headline}
          </h4>
          <p className="text-xs text-gray-300 leading-relaxed">
            {rec.description}
          </p>
        </div>

        {activeVehicle && currentBattery < 80 && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#12121A] border border-white/10 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#00FF66]" />
              <div>
                <span className="text-gray-400 block text-[10px]">Estimated to 80% SoC</span>
                <span className="text-white font-bold font-mono">
                  ~{chargeEst.fastPhaseMinutes} mins ({chargeEst.energyNeededKwh} kWh)
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-gray-400">
              @ {maxFastKw} kW Fast
            </span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 font-mono">
          BMS Saturation Curve Model
        </span>
        <Link href="/dashboard/trips">
          <Button variant="neon" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Open Smart Charging
          </Button>
        </Link>
      </div>
    </Card>
  );
};
