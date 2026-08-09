'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useEV } from '@/lib/context/ev-context';
import { Car, Bike } from 'lucide-react';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';

export const MyEvCard: React.FC = () => {
  const { activeVehicle } = useEV();
  const isBike = isTwoWheeler(activeVehicle);

  if (!activeVehicle) {
    return (
      <Card className="p-6 bg-[#0D0D12]">
        <div className="text-center py-6 space-y-2">
          <Car className="w-8 h-8 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No Active Vehicle Selected</h3>
          <p className="text-xs text-gray-400">Add an EV profile to unlock custom compatibility.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-[#0D0D12] border-white/15 relative flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              {isBike ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">
                {isBike ? 'Active Two-Wheeler' : 'Active Electric Car'}
              </span>
              <h3 className="text-lg font-bold text-white">{activeVehicle.brand} {activeVehicle.model}</h3>
            </div>
          </div>
          <Badge variant="neon" size="sm">ACTIVE GARAGE</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-5">
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-gray-400 block text-[10px]">Battery Capacity</span>
            <span className="text-white font-bold text-base">{activeVehicle.batteryCapacityKwh} kWh</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-gray-400 block text-[10px]">Connector Port</span>
            <span className="text-[#00FF66] font-bold text-base">{activeVehicle.connectorType}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-gray-400 block text-[10px]">Max AC Speed</span>
            <span className="text-white font-bold text-base">{activeVehicle.maxAcKw} kW</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-gray-400 block text-[10px]">Max DC Speed</span>
            <span className="text-white font-bold text-base">{activeVehicle.maxDcKw} kW</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
