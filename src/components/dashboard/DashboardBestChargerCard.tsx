'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge, CompatibilityBadge } from '../ui/Badge';
import { EVVehicle } from '@/lib/types';
import { RankedStation } from '@/lib/services/smart-discovery-engine';
import {
  MapPin,
  Zap,
  ShieldCheck,
  ArrowRight,
  Navigation,
  Clock,
  Compass,
  AlertCircle,
} from 'lucide-react';

interface DashboardBestChargerCardProps {
  activeVehicle: EVVehicle | null;
  bestStation: RankedStation | null;
  isLoading?: boolean;
}

export const DashboardBestChargerCard: React.FC<DashboardBestChargerCardProps> = ({
  activeVehicle,
  bestStation,
  isLoading,
}) => {
  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-5">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#00FF66] uppercase tracking-widest block font-bold">
                COMPATIBILITY RANKED
              </span>
              <h3 className="text-base font-bold text-white">Best Nearby Charger</h3>
            </div>
          </div>

          {bestStation && (
            <Badge variant="compatible" size="sm">
              BEST MATCH
            </Badge>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="p-6 rounded-2xl bg-[#12121A] text-center space-y-2">
            <div className="w-6 h-6 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-gray-400">Ranking stations for {activeVehicle?.model || 'EV'}...</p>
          </div>
        )}

        {/* Unavailable State */}
        {!isLoading && !bestStation && (
          <div className="p-6 rounded-2xl bg-[#12121A] border border-white/10 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-gray-500 mx-auto" />
            <h4 className="text-sm font-bold text-gray-300">Nearby charger information unavailable</h4>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              Open the full charger discovery map to search by city or GPS coordinates.
            </p>
          </div>
        )}

        {/* Populated Best Station Match */}
        {!isLoading && bestStation && (
          <div className="p-4 rounded-2xl bg-[#12121A] border border-[#00FF66]/30 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-white leading-tight">
                  {bestStation.station.name}
                </h4>
                <p className="text-xs text-gray-400 mt-0.5">
                  {bestStation.station.operator} • {bestStation.station.address}
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#00FF66] font-mono shrink-0">
                ~{bestStation.station.distanceKm} km
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono font-bold text-white">
                {bestStation.compatibility.matchedConnector || bestStation.station.connectors?.[0]?.type || 'CCS2'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-[#00FF66]/10 text-[#00FF66] text-xs font-mono font-bold">
                {bestStation.maxPowerKw} kW {bestStation.speedCategory}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-white/5 text-gray-400 text-xs font-mono">
                Arrival SoC: ~{bestStation.estimatedArrivalBatteryPercent}%
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#00FF66]/10 text-[11px] text-[#00FF66] flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">{bestStation.reason}</span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 font-mono">
          Auto-Filtered for {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'your EV'}
        </span>
        <Link href="/dashboard/chargers">
          <Button variant="neon" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Find All Chargers
          </Button>
        </Link>
      </div>
    </Card>
  );
};
