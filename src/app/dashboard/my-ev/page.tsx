'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useEV } from '@/lib/context/ev-context';
import { EVVehicle } from '@/lib/types';
import { Car, Battery, Plus, ShieldCheck, Zap, Edit3 } from 'lucide-react';
import Link from 'next/link';
import { EditEvModal } from '@/components/dashboard/EditEvModal';

export default function MyEVGaragePage() {
  const { vehicles, activeVehicle, setActiveVehicleId } = useEV();
  const [editingVehicle, setEditingVehicle] = useState<EVVehicle | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My EV Garage</h1>
          <p className="text-xs text-gray-400 mt-0.5">Manage and edit your registered electric vehicles and specifications</p>
        </div>
        <Link href="/onboarding">
          <Button variant="neon" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
            Add Vehicle to Garage
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {vehicles.map((v) => {
          const isActive = v.id === activeVehicle?.id;
          return (
            <Card
              key={v.id}
              className={`p-6 bg-[#0D0D12] transition-all flex flex-col justify-between ${
                isActive ? 'border-[#00FF66]/50 shadow-[0_0_20px_rgba(0,255,102,0.1)]' : 'border-white/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-white">{v.brand} {v.model}</h3>
                      {v.nickname && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300 font-mono">
                          &quot;{v.nickname}&quot;
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{v.variant} • {v.year}</p>
                  </div>
                  {isActive ? (
                    <Badge variant="compatible">ACTIVE EV</Badge>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setActiveVehicleId(v.id)}>
                      Set Active
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-white/10 mb-4">
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-gray-400 block text-[10px]">Battery Capacity</span>
                    <span className="text-white font-bold text-sm">{v.batteryCapacityKwh} kWh</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-gray-400 block text-[10px]">Connector Port</span>
                    <span className="text-[#00FF66] font-bold text-sm">{v.connectorType}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-gray-400 block text-[10px]">Max AC Speed</span>
                    <span className="text-white font-bold text-sm">{v.maxAcKw} kW</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-gray-400 block text-[10px]">Max DC Fast</span>
                    <span className="text-white font-bold text-sm">{v.maxDcKw} kW</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[10px] font-mono text-gray-500">WLTP: {v.claimedRangeKm} km</span>
                <Button
                  variant="glass"
                  size="sm"
                  onClick={() => setEditingVehicle(v)}
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                >
                  Edit EV Specs
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <EditEvModal
        isOpen={!!editingVehicle}
        onClose={() => setEditingVehicle(null)}
        vehicleToEdit={editingVehicle}
      />
    </div>
  );
}
