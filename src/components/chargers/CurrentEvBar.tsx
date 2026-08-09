'use client';

import React from 'react';
import Link from 'next/link';
import { EVVehicle } from '@/lib/types';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { Badge } from '../ui/Badge';
import { Car, Bike, PlusCircle, SlidersHorizontal } from 'lucide-react';

interface CurrentEvBarProps {
  activeVehicle: EVVehicle | null;
}

export const CurrentEvBar: React.FC<CurrentEvBarProps> = ({ activeVehicle }) => {
  if (!activeVehicle) {
    return (
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-amber-400">
          <SlidersHorizontal className="w-5 h-5 shrink-0" />
          <div>
            <span className="font-bold block text-white text-sm">No EV Profile Configured</span>
            <span className="text-gray-300">
              Add your EV to unlock personalized vehicle-aware compatibility filtering.
            </span>
          </div>
        </div>
        <Link
          href="/onboarding"
          className="px-4 py-2 rounded-xl bg-[#00FF66] text-[#070709] font-bold text-xs hover:bg-[#00E55C] transition-colors shrink-0 text-center inline-flex items-center justify-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add My EV</span>
        </Link>
      </div>
    );
  }

  const isBike = isTwoWheeler(activeVehicle);

  const getSystemName = () => {
    if (!isBike) return `${activeVehicle.connectorType} Port`;
    const brandLower = (activeVehicle.brand || '').toLowerCase();
    if (brandLower.includes('ola')) return 'Ola Hypercharger / 15A Socket';
    if (brandLower.includes('ather')) return 'Ather Grid / 15A Socket';
    if (brandLower.includes('vida')) return 'Vida Fast Hub / 15A Socket';
    return activeVehicle.twoWheelerCharging?.fastCharging?.networkName || '15A / 5A Portable Socket';
  };

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0D0D14] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold shrink-0">
          {isBike ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
        </div>
        <div>
          <span className="text-gray-400 text-[11px] block font-mono">
            Finding chargers for:
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-white font-extrabold text-sm">
              {activeVehicle.brand} {activeVehicle.model}
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-[#00FF66] font-mono font-bold">
              {getSystemName()}
            </span>
            <Badge variant="compatible" size="sm">
              {isBike ? '🛵 Electric Two-Wheeler' : '🚗 Electric Car'}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <Link
          href="/dashboard/my-ev"
          className="text-xs text-[#00FF66] hover:underline font-semibold"
        >
          Change Vehicle →
        </Link>
      </div>
    </div>
  );
};
