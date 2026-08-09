'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useEV } from '@/lib/context/ev-context';
import { MapPin, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export const FindChargersCard: React.FC = () => {
  const { activeVehicle } = useEV();

  return (
    <Card className="p-6 bg-[#0D0D12] border-[#00FF66]/30 shadow-[0_0_20px_rgba(0,255,102,0.1)] relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <div className="flex items-center gap-2">
            <Badge variant="compatible">Auto-Compatibility Filtered</Badge>
            {activeVehicle && (
              <span className="text-xs text-gray-400 font-mono">
                Matching {activeVehicle.connectorType} • Up to {activeVehicle.maxDcKw} kW
              </span>
            )}
          </div>

          <h2 className="text-2xl font-bold text-white tracking-tight">
            Find a charger for your EV
          </h2>

          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            ChargeGoh checks station plug types, peak kW rates, and local tariffs to recommend chargers matching your vehicle profile.
          </p>
        </div>

        <div className="shrink-0">
          <Link href="/dashboard/chargers">
            <Button variant="neon" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
              Find Nearby Chargers
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};
