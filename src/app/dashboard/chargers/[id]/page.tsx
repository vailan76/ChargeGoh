'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import { NormalizedStation } from '@/lib/types/charging';
import { fetchNearbyStations } from '@/lib/services/charging-station-service';
import { checkChargerCompatibility } from '@/lib/services/compatibility-engine';
import { categorizeChargingSpeed } from '@/lib/services/smart-discovery-engine';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, CompatibilityBadge } from '@/components/ui/Badge';
import { ConnectorVisual } from '@/components/ui/ConnectorVisual';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  ArrowLeft,
  DollarSign,
  Clock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function StationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const stationId = params.id as string;
  const { activeVehicle } = useEV();

  const [station, setStation] = useState<NormalizedStation | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const res = await fetchNearbyStations(15.4909, 73.8278, 50);
      const found = res.stations.find((s) => s.id === stationId);
      setStation(found || null);
      setIsLoading(false);
    }
    load();
  }, [stationId]);

  if (isLoading) {
    return (
      <div className="p-8 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-gray-400 font-mono">Loading station specifications...</p>
      </div>
    );
  }

  if (!station) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-xl mx-auto">
        <h3 className="text-lg font-bold text-white">Station Not Found</h3>
        <p className="text-xs text-gray-400">
          The requested charging station could not be loaded from active map records.
        </p>
        <Link href="/dashboard/chargers">
          <Button variant="neon" size="sm">
            ← Return to Charger Discovery
          </Button>
        </Link>
      </Card>
    );
  }

  const compatibility = checkChargerCompatibility(activeVehicle, station);
  const maxPower = station.connectors && station.connectors.length > 0
    ? Math.max(...station.connectors.map((c) => c.powerKw || 3.3))
    : 3.3;
  const speed = categorizeChargingSpeed(maxPower);

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <Link href="/dashboard/chargers">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Map
          </Button>
        </Link>
        <Badge variant={compatibility.status === 'compatible' ? 'compatible' : compatibility.status === 'unknown' ? 'partial' : 'incompatible'}>
          {compatibility.status === 'compatible' ? '🟢 Confirmed Compatible' : compatibility.status === 'unknown' ? '🟡 Compatibility Uncertain' : '🔴 Incompatible'}
        </Badge>
      </div>

      <Card className="p-6 sm:p-8 bg-[#0D0D14] border-white/15 space-y-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FF66] font-bold block">
            ⚡ {station.operator} • {speed} CHARGING
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            {station.name}
          </h1>
          <p className="text-xs text-gray-400 font-mono mt-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#00FF66]" />
            <span>{station.address}, {station.city} ({station.distanceKm} km away)</span>
          </p>
        </div>

        {/* Compatibility Banner */}
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center gap-3 ${
            compatibility.status === 'compatible'
              ? 'bg-[#00FF66]/10 border-[#00FF66]/30 text-[#00FF66]'
              : compatibility.status === 'unknown'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {compatibility.status === 'compatible' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : compatibility.status === 'unknown' ? (
            <AlertTriangle className="w-5 h-5 shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0" />
          )}
          <div>
            <span className="font-bold block">
              {compatibility.status === 'compatible'
                ? 'Compatible with your EV'
                : compatibility.status === 'unknown'
                ? 'Compatibility Uncertain'
                : 'Not Compatible'}
            </span>
            <span>{compatibility.reason}</span>
          </div>
        </div>

        {/* Connectors Available */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
            Available Charging Inlets & Ports
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {station.connectors.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3.5"
              >
                <ConnectorVisual type={c.type} isSelected={false} size="sm" />
                <div>
                  <h4 className="font-bold text-white text-sm">{c.type}</h4>
                  <p className="text-xs text-gray-400 font-mono">
                    {c.powerKw} kW • {c.currentType} Current • {c.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <Button variant="ghost" size="md" onClick={() => router.push('/dashboard/chargers')}>
            Back to Discovery
          </Button>

          <Button
            variant="neon"
            size="lg"
            onClick={handleGetDirections}
            leftIcon={<Navigation className="w-4 h-4" />}
          >
            Start GPS Directions
          </Button>
        </div>
      </Card>
    </div>
  );
}
