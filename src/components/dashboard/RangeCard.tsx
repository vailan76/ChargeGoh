'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Compass, Info, ShieldAlert } from 'lucide-react';
import { useEV } from '@/lib/context/ev-context';

export const RangeCard: React.FC = () => {
  const { activeVehicle } = useEV();

  return (
    <Card className="p-6 bg-[#0D0D12] border-white/15 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Range Intelligence</span>
            <h3 className="text-base font-bold text-white">Estimated Driving Range</h3>
          </div>
        </div>

        <div className="my-4 p-4 rounded-2xl bg-[#12121A] border border-white/10 text-center space-y-2">
          <span className="text-3xl font-extrabold text-gray-500 font-mono">-- km</span>
          <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto">
            Connect your EV or add trip history data to generate an accurate real-world range estimate.
          </p>
        </div>

        {activeVehicle && (
          <div className="p-3 rounded-xl bg-white/5 text-xs flex items-center justify-between text-gray-400">
            <span>Factory Claimed Range:</span>
            <span className="text-white font-semibold">{activeVehicle.claimedRangeKm} km (WLTP)</span>
          </div>
        )}
      </div>
    </Card>
  );
};
