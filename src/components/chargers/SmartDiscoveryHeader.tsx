'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { LocationAutocompleteInput, SelectedLocationData } from '../ui/LocationAutocompleteInput';
import {
  MapPin,
  Navigation,
  BatteryCharging,
  Locate,
  Car,
  Bike,
  Sparkles,
  ChevronDown,
  ShieldCheck,
  X,
  Edit2,
} from 'lucide-react';

interface SmartDiscoveryHeaderProps {
  currentBatteryPercent: number;
  onBatteryChange: (pct: number) => void;
  estimatedRemainingKm: number;
  isFallbackRange: boolean;
  currentLocationName: string;
  onUseCurrentLocation: () => void;
  onSearchCurrentLocation?: (origin: string) => void;
  onSelectCurrentLocation?: (location: SelectedLocationData) => void;
  destinationName?: string;
  onSearchDestination: (destination: string) => void;
  onSelectDestination?: (location: SelectedLocationData) => void;
  onFindBestChargers: (destinationOverride?: string) => void;
  isLocating: boolean;
  isLocationDenied: boolean;
}

export const SmartDiscoveryHeader: React.FC<SmartDiscoveryHeaderProps> = ({
  currentBatteryPercent,
  onBatteryChange,
  estimatedRemainingKm,
  isFallbackRange,
  currentLocationName,
  onUseCurrentLocation,
  onSearchCurrentLocation,
  onSelectCurrentLocation,
  destinationName = '',
  onSearchDestination,
  onSelectDestination,
  onFindBestChargers,
  isLocating,
  isLocationDenied,
}) => {
  const { activeVehicle, vehicles, setActiveVehicleId } = useEV();
  const isBike = isTwoWheeler(activeVehicle);
  const [destinationInput, setDestinationInput] = useState<string>(destinationName);
  const [isEditingOrigin, setIsEditingOrigin] = useState<boolean>(false);
  const [originInput, setOriginInput] = useState<string>('');
  const [isVehicleDropdownOpen, setIsVehicleDropdownOpen] = useState<boolean>(false);

  useEffect(() => {
    setDestinationInput(destinationName);
  }, [destinationName]);

  const handleApplyOriginText = () => {
    const trimmed = originInput.trim();
    if (trimmed && onSearchCurrentLocation) {
      onSearchCurrentLocation(trimmed);
      setIsEditingOrigin(false);
      setOriginInput('');
    }
  };

  const handleSelectOrigin = (loc: SelectedLocationData) => {
    if (onSelectCurrentLocation) {
      onSelectCurrentLocation(loc);
    } else if (onSearchCurrentLocation) {
      onSearchCurrentLocation(loc.name);
    }
    setIsEditingOrigin(false);
    setOriginInput('');
  };

  const handleSelectDest = (loc: SelectedLocationData) => {
    setDestinationInput(loc.name);
    if (onSelectDestination) {
      onSelectDestination(loc);
    } else {
      onSearchDestination(loc.name);
    }
  };

  const handleTriggerFindBestCharger = () => {
    onFindBestChargers(destinationInput.trim());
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
              ROUTE-AWARE INTELLIGENCE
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
              <div className="absolute right-0 mt-2 w-[calc(100vw-3rem)] sm:w-64 max-w-xs rounded-2xl bg-[#0D0D14] border border-white/20 shadow-2xl p-2 z-50 space-y-1">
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
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Current Location (4 cols) - INDEPENDENT ORIGIN AUTOCOMPLETE */}
        <div className="md:col-span-4 space-y-1.5">
          {isEditingOrigin ? (
            <LocationAutocompleteInput
              label="Search Current Location"
              placeholder="Type origin (e.g. Panjim, Porvorim)..."
              value={originInput}
              onChange={setOriginInput}
              onSelectLocation={handleSelectOrigin}
              onSubmit={handleApplyOriginText}
              autoFocus
              actionButton={
                <button
                  type="button"
                  onClick={() => setIsEditingOrigin(false)}
                  className="text-[10px] font-mono text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
              }
              icon={<MapPin className="w-4 h-4 text-[#00FF66]" />}
            />
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
                  Current Location (Origin)
                </label>
                {onSearchCurrentLocation && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingOrigin(true);
                      setOriginInput('');
                    }}
                    className="text-[10px] font-mono text-[#00FF66] hover:underline flex items-center gap-1"
                  >
                    <Edit2 className="w-2.5 h-2.5" />
                    Change
                  </button>
                )}
              </div>

              <div className="w-full bg-[#12121A] border border-white/15 rounded-2xl px-4 py-3 text-xs text-white flex items-center justify-between min-h-[48px]">
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-4 h-4 text-[#00FF66] shrink-0" />
                  <span className="truncate font-semibold">{currentLocationName || 'Detecting Location...'}</span>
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
          )}

          {isLocationDenied && (
            <p className="text-[10px] text-amber-400 font-mono">
              Location access disabled in browser. Using manual coordinates.
            </p>
          )}
        </div>

        {/* Destination (4 cols) - INDEPENDENT DESTINATION AUTOCOMPLETE */}
        <div className="md:col-span-4 space-y-1.5">
          <LocationAutocompleteInput
            label="Destination (Optional)"
            placeholder="Where are you going? (e.g. Margao, INOX)..."
            value={destinationInput}
            onChange={setDestinationInput}
            onSelectLocation={handleSelectDest}
            onSubmit={handleTriggerFindBestCharger}
            actionButton={
              destinationInput ? (
                <button
                  type="button"
                  onClick={() => {
                    setDestinationInput('');
                    onSearchDestination('');
                  }}
                  className="text-[10px] font-mono text-gray-400 hover:text-red-400 flex items-center gap-0.5"
                >
                  <X className="w-2.5 h-2.5" />
                  Clear
                </button>
              ) : null
            }
            icon={<Navigation className="w-4 h-4 text-cyan-400" />}
          />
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

        {/* Primary Action Button - Sole CTA */}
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
            type="button"
            onClick={handleTriggerFindBestCharger}
            variant="neon"
            size="lg"
            className="w-full sm:w-auto px-8 rounded-2xl font-bold self-end sm:self-auto shadow-[0_0_20px_rgba(0,255,102,0.2)]"
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            Find Best Charger
          </Button>
        </div>
      </div>
    </Card>
  );
};
