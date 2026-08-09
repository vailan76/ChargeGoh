'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  MapPin,
  Navigation,
  BatteryCharging,
  Locate,
  Search,
  Car,
  Bike,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';

interface SmartDiscoveryHeaderProps {
  currentBatteryPercent: number;
  onBatteryChange: (pct: number) => void;
  estimatedRemainingKm: number;
  isFallbackRange: boolean;
  onUseCurrentLocation: () => void;
  onSearchDestination: (destination: string) => void;
  onFindBestChargers: () => void;
  isLocating: boolean;
  locationName: string;
  isLocationDenied: boolean;
}

export const SmartDiscoveryHeader: React.FC<SmartDiscoveryHeaderProps> = ({
  currentBatteryPercent,
  onBatteryChange,
  estimatedRemainingKm,
  isFallbackRange,
  onUseCurrentLocation,
  onSearchDestination,
  onFindBestChargers,
  isLocating,
  locationName,
  isLocationDenied,
}) => {
  const { activeVehicle, vehicles, setActiveVehicleId } = useEV();
  const isBike = isTwoWheeler(activeVehicle);
  const [destinationInput, setDestinationInput] = useState<string>('');
  const [isVehicleDropdownOpen, setIsVehicleDropdownOpen] = useState<boolean>(false);

  const handleDestinationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (destinationInput.trim()) {
      onSearchDestination(destinationInput.trim());
    } else {
      onFindBestChargers();
    }
  };

  return (
    <Card className="p-5 sm:p-7 bg-[#0D0D14] border-white/15 space-y-6 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
      {/* 1. Header Title & Active Vehicle Dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FF66] font-bold">
              SMART CHARGING DISCOVERY
            </span>
            <Badge variant="neon" size="sm">
              PHASE 6 ROUTE-AWARE
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Find the best charger for your EV
          </h1>
        </div>

        {/* Current Vehicle Switcher */}
        {activeVehicle ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsVehicleDropdownOpen(!isVehicleDropdownOpen)}
              className="px-4 py-2.5 rounded-2xl bg-[#12121A] hover:bg-white/10 border border-white/15 hover:border-[#00FF66]/50 transition-all flex items-center gap-2.5 text-xs text-white"
            >
              <div className="w-6 h-6 rounded-lg bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold shrink-0">
                {isBike ? <Bike className="w-3.5 h-3.5" /> : <Car className="w-3.5 h-3.5" />}
              </div>
              <div className="text-left">
                <span className="text-[9px] font-mono text-gray-400 block uppercase">Current Vehicle</span>
                <span className="font-bold">{activeVehicle.brand} {activeVehicle.model}</span>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 ml-1" />
            </button>

            {/* Dropdown Menu */}
            {isVehicleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0D0D14] border border-white/20 shadow-2xl p-2 z-50 space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase px-3 py-1 block">
                  Select Active Vehicle
                </span>
                {vehicles.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setActiveVehicleId(v.id);
                      setIsVehicleDropdownOpen(false);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left text-xs transition-colors flex items-center justify-between ${
                      v.id === activeVehicle.id
                        ? 'bg-[#00FF66]/10 text-[#00FF66] font-bold border border-[#00FF66]/30'
                        : 'text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <span>{v.brand} {v.model}</span>
                    <span className="text-[10px] font-mono text-gray-500">{v.connectorType}</span>
                  </button>
                ))}
                <div className="pt-2 border-t border-white/10">
                  <Link
                    href="/onboarding"
                    className="w-full py-1.5 px-3 rounded-lg text-[11px] text-[#00FF66] hover:underline font-semibold block text-center"
                  >
                    + Add Another Vehicle
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link href="/onboarding">
            <Button variant="neon" size="sm">
              + Configure My EV
            </Button>
          </Link>
        )}
      </div>

      {/* 2. Three Column Smart Input Controls: Location, Destination, Battery */}
      <form onSubmit={handleDestinationSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Current Location (4 cols) */}
        <div className="md:col-span-4 space-y-1.5">
          <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
            Current Location
          </label>
          <div className="relative">
            <div className="w-full bg-[#12121A] border border-white/15 rounded-2xl px-4 py-3 text-xs text-white flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <MapPin className="w-4 h-4 text-[#00FF66] shrink-0" />
                <span className="truncate font-semibold">{locationName || 'Detecting Location...'}</span>
              </div>
              <button
                type="button"
                onClick={onUseCurrentLocation}
                disabled={isLocating}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-[#00FF66]/20 text-gray-300 hover:text-[#00FF66] transition-colors shrink-0"
                title="Use my current GPS location"
              >
                <Locate className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin text-[#00FF66]' : ''}`} />
              </button>
            </div>
          </div>
          {isLocationDenied && (
            <p className="text-[10px] text-amber-400 font-mono">
              Location access disabled in browser. Using manual coordinates.
            </p>
          )}
        </div>

        {/* Destination (4 cols) */}
        <div className="md:col-span-4 space-y-1.5">
          <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
            Destination (Optional)
          </label>
          <div className="relative">
            <input
              type="text"
              value={destinationInput}
              onChange={(e) => setDestinationInput(e.target.value)}
              placeholder="Where are you going? (e.g. Margao, Panaji)"
              className="w-full bg-[#12121A] border border-white/15 focus:border-[#00FF66] rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none transition-colors"
            />
            <Navigation className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Current Battery Level & Range Math (4 cols) */}
        <div className="md:col-span-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
              Current Battery
            </label>
            <span className="text-xs font-mono font-extrabold text-[#00FF66]">
              {currentBatteryPercent}% (~{estimatedRemainingKm} km)
            </span>
          </div>

          <div className="p-2.5 rounded-2xl bg-[#12121A] border border-white/15 space-y-2">
            <input
              type="range"
              min="5"
              max="100"
              step="1"
              value={currentBatteryPercent}
              onChange={(e) => onBatteryChange(Number(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00FF66]"
            />
            <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
              <span>Estimated range remaining:</span>
              <span className="text-white font-bold">~{estimatedRemainingKm} km</span>
            </div>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="md:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0" />
            <span>
              {isFallbackRange
                ? 'Estimated from verified vehicle specifications.'
                : 'Calculated from your historical driving efficiency.'}
            </span>
          </div>

          <Button
            type="submit"
            variant="neon"
            size="lg"
            className="px-8 rounded-2xl font-bold self-end sm:self-auto"
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            Find Best Chargers
          </Button>
        </div>
      </form>
    </Card>
  );
};
