'use client';

import React from 'react';
import Link from 'next/link';
import { RankedStation } from '@/lib/services/smart-discovery-engine';
import { EVVehicle } from '@/lib/types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge, CompatibilityBadge } from '../ui/Badge';
import {
  Sparkles,
  Zap,
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface BestChargerCardProps {
  bestMatch: RankedStation | null;
  activeVehicle: EVVehicle | null;
  onOpenDetails: (station: any) => void;
  onUseCharger: (ranked: RankedStation) => void;
}

export const BestChargerCard: React.FC<BestChargerCardProps> = ({
  bestMatch,
  activeVehicle,
  onOpenDetails,
  onUseCharger,
}) => {
  if (!bestMatch) return null;

  const st = bestMatch.station;
  const primaryConn = st.connectors && st.connectors.length > 0 ? st.connectors[0] : null;

  const handleGetDirections = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `https://www.google.com/maps/dir/?api=1&destination=${st.latitude},${st.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="p-6 bg-[#0D0D14] border-[#00FF66]/40 shadow-[0_0_35px_rgba(0,255,102,0.15)] relative overflow-hidden space-y-4">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#00FF66]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#00FF66] text-[#070709] font-bold">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FF66] font-bold block">
              TOP RECOMMENDATION
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Best match for your {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'EV'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="compatible" size="md">
            🟢 Confirmed Compatible
          </Badge>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold text-white">
            {bestMatch.speedCategory} Charging
          </span>
        </div>
      </div>

      {/* Station Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {st.name}
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 font-mono text-gray-300">
              ⚡ {st.operator}
            </span>
          </div>

          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5 font-mono">
            <MapPin className="w-3.5 h-3.5 text-[#00FF66]" />
            <span>{st.address}, {st.city}</span>
            <span className="text-gray-600">•</span>
            <span className="text-white font-bold">{st.distanceKm} km away</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenDetails(st)}
            className="text-xs text-gray-300 hover:text-white"
          >
            View Charger
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleGetDirections}
            leftIcon={<Navigation className="w-3.5 h-3.5" />}
            className="text-xs border-white/20 hover:border-[#00FF66]"
          >
            Directions
          </Button>

          <Button
            variant="neon"
            size="sm"
            onClick={() => onUseCharger(bestMatch)}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            className="font-bold text-xs"
          >
            Use This Charger
          </Button>
        </div>
      </div>

      {/* Specifications Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-white/10 font-mono">
        <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
          <span className="text-[10px] text-gray-400 uppercase block">Connector</span>
          <span className="text-[#00FF66] font-bold text-sm">
            {primaryConn?.type || 'Type 2'}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
          <span className="text-[10px] text-gray-400 uppercase block">Charging Power</span>
          <span className="text-white font-bold text-sm">
            {bestMatch.maxPowerKw} kW ({primaryConn?.currentType || 'DC'})
          </span>
        </div>

        <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
          <span className="text-[10px] text-gray-400 uppercase block">Charging Speed</span>
          <span className="text-white font-bold text-sm">
            {bestMatch.speedCategory}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
          <span className="text-[10px] text-gray-400 uppercase block">Estimated Arrival SoC</span>
          <span className="text-cyan-400 font-bold text-sm">
            ~{bestMatch.estimatedArrivalBatteryPercent}% Battery
          </span>
        </div>
      </div>

      {/* Reason Pill */}
      <div className="p-3 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/20 text-xs text-[#00FF66] flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{bestMatch.reason}</span>
      </div>
    </Card>
  );
};
