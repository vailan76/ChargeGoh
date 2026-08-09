'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  Compass,
  Navigation,
  MapPin,
  ArrowRight,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface SavedTripData {
  id: string;
  title: string;
  origin_name?: string;
  destination_name?: string;
  distance_km?: number;
  feasibility_state?: string;
  charging_stops?: any[];
  created_at?: string;
}

interface DashboardUpcomingTripCardProps {
  latestTrip: SavedTripData | null;
}

export const DashboardUpcomingTripCard: React.FC<DashboardUpcomingTripCardProps> = ({
  latestTrip,
}) => {
  const hasStops = (latestTrip?.charging_stops?.length || 0) > 0;
  const isDirect = latestTrip?.feasibility_state === 'DIRECT_TRIP_LIKELY' || !hasStops;

  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-5">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block font-bold">
                HIGHWAY CORRIDOR
              </span>
              <h3 className="text-base font-bold text-white">Upcoming Trip</h3>
            </div>
          </div>

          {latestTrip && (
            <Badge variant={isDirect ? 'compatible' : 'partial'} size="sm">
              {isDirect ? 'DIRECT TRIP' : `${latestTrip.charging_stops?.length} STOPS`}
            </Badge>
          )}
        </div>

        {latestTrip ? (
          <div className="p-4 rounded-2xl bg-[#12121A] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#00FF66]" />
                <h4 className="text-sm font-bold text-white">
                  {latestTrip.origin_name || 'Panaji'} → {latestTrip.destination_name || latestTrip.title}
                </h4>
              </div>
              {latestTrip.distance_km && (
                <span className="text-xs font-mono font-bold text-white">
                  {latestTrip.distance_km} km
                </span>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-white/5 text-[11px] text-gray-300 flex items-center justify-between">
              <span>Charging Status:</span>
              <span className={isDirect ? 'text-[#00FF66] font-semibold' : 'text-amber-400 font-semibold'}>
                {isDirect
                  ? 'Charging: Not currently required'
                  : `${latestTrip.charging_stops?.length || 1} compatible charging stop recommended`}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#12121A] border border-white/10 space-y-2">
            <h4 className="text-sm font-bold text-white">Planning a trip?</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              Find compatible charging stops along your route, calculate arrival battery, and avoid range anxiety.
            </p>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 font-mono">
          Tortuosity & Buffer Engine
        </span>
        <Link href="/trip-planner">
          <Button variant="neon" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
            {latestTrip ? 'View Trip Details' : 'Plan a Trip'}
          </Button>
        </Link>
      </div>
    </Card>
  );
};
