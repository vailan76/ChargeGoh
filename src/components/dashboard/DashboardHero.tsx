'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { EVVehicle, UserProfile, getUserDisplayName } from '@/lib/types';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  Car,
  Bike,
  Zap,
  ChevronDown,
  Plus,
  ShieldCheck,
  Battery,
  Sparkles,
  ArrowRight,
  Check,
} from 'lucide-react';

interface DashboardHeroProps {
  user: UserProfile | null;
  activeVehicle: EVVehicle | null;
  vehicles: EVVehicle[];
  onSelectVehicle: (id: string) => void;
  currentBattery: number;
  estimatedRangeKm: number | null;
  isEmpiricalRange: boolean;
}

export const DashboardHero: React.FC<DashboardHeroProps> = ({
  user,
  activeVehicle,
  vehicles,
  onSelectVehicle,
  currentBattery,
  estimatedRangeKm,
  isEmpiricalRange,
}) => {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSwitcherOpen(false);
      }
    };

    if (switcherOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [switcherOpen]);

  const getTimeOfDayGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // 1. New User Empty State (No EV configured)
  if (!activeVehicle) {
    return (
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0D0D14] to-[#070709] border border-white/15 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#00FF66]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00FF66]/10 border border-[#00FF66]/30 text-[#00FF66] text-xs font-mono font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>WELCOME TO CHARGEGOH</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {getTimeOfDayGreeting()}, <span className="text-[#00FF66]">{getUserDisplayName(user, 'EV Driver')}</span>
          </h1>

          <p className="text-sm text-gray-300 leading-relaxed">
            Add your EV to unlock personalized charging compatibility, smart trip planning, empirical range predictions, and the ChargeGoh AI copilot.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link href="/dashboard/my-ev">
              <Button variant="neon" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Add Your EV
              </Button>
            </Link>
            <Link href="/onboarding">
              <Button variant="outline" size="md">
                Launch Setup Wizard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isBike = isTwoWheeler(activeVehicle);

  return (
    <div className="p-5 sm:p-8 rounded-3xl bg-[#0D0D14] border border-white/15 relative shadow-2xl space-y-6">
      {/* Background ambient lighting */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#00FF66]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Greeting & Garage Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5 relative z-20">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono text-[#00FF66] uppercase tracking-widest font-bold">
              EV COMMAND CENTER
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-[10px] font-mono text-gray-400">Live Telemetry</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {getTimeOfDayGreeting()},{' '}
            <span className="text-[#00FF66]">{getUserDisplayName(user, 'Driver')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
            Here&apos;s how your {activeVehicle.brand} {activeVehicle.model} is doing today.
          </p>
        </div>

        {/* Multi-Vehicle Garage Switcher */}
        <div className="relative" ref={switcherRef}>
          <button
            type="button"
            onClick={() => setSwitcherOpen(!switcherOpen)}
            className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 px-4 py-2.5 rounded-2xl bg-white/5 border border-white/15 hover:border-[#00FF66]/40 hover:bg-white/10 transition-all text-xs group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold shrink-0">
                {isBike ? <Bike className="w-4 h-4" /> : <Car className="w-4 h-4" />}
              </div>
              <div className="flex flex-col text-left">
                <span className="text-white font-bold max-w-[180px] sm:max-w-[160px] truncate group-hover:text-[#00FF66] transition-colors">
                  {activeVehicle.brand} {activeVehicle.model}
                </span>
                <span className="text-[10px] text-gray-400 font-mono">
                  {activeVehicle.batteryCapacityKwh} kWh • {activeVehicle.connectorType}
                </span>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform duration-200 ml-1 shrink-0 ${
                switcherOpen ? 'rotate-180 text-[#00FF66]' : ''
              }`}
            />
          </button>

          {/* Switcher Dropdown (Properly positioned & completely opaque) */}
          {switcherOpen && (
            <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-full sm:w-80 min-w-[280px] max-w-[calc(100vw-2.5rem)] rounded-2xl bg-[#0D0D14] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.9)] p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-bold">
                  My EV Garage ({vehicles.length})
                </span>
                <Link
                  href="/dashboard/my-ev"
                  className="text-[10px] text-[#00FF66] hover:underline font-mono font-semibold"
                  onClick={() => setSwitcherOpen(false)}
                >
                  Manage Garage →
                </Link>
              </div>

              <div className="space-y-1 my-1.5 max-h-60 overflow-y-auto pr-0.5">
                {vehicles.map((v) => {
                  const isSelected = v.id === activeVehicle.id;
                  const vIsBike = isTwoWheeler(v);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        onSelectVehicle(v.id);
                        setSwitcherOpen(false);
                      }}
                      className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between text-xs transition-all ${
                        isSelected
                          ? 'bg-[#00FF66]/15 text-white font-bold border border-[#00FF66]/40'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-[#00FF66] text-[#070709]' : 'bg-white/10 text-gray-400'
                          }`}
                        >
                          {vIsBike ? <Bike className="w-4 h-4" /> : <Car className="w-4 h-4" />}
                        </div>
                        <div className="truncate">
                          <div className={`truncate ${isSelected ? 'text-[#00FF66]' : 'text-white'}`}>
                            {v.brand} {v.model}
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono">
                            {v.batteryCapacityKwh} kWh • {v.connectorType}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#00FF66]/20 border border-[#00FF66] flex items-center justify-center shrink-0 ml-2">
                          <Check className="w-3 h-3 text-[#00FF66] stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/10">
                <Link
                  href="/dashboard/my-ev"
                  onClick={() => setSwitcherOpen(false)}
                  className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-[#00FF66]/10 text-gray-300 hover:text-[#00FF66] text-xs flex items-center justify-center gap-2 font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another EV</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Hero Card Grid: Vehicle Spotlight + Instant Battery Status */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
        {/* Left Column: Vehicle Identity & Specs */}
        <div className="md:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neon" size="sm">
              {isBike ? 'ELECTRIC 2-WHEELER' : 'ELECTRIC VEHICLE'}
            </Badge>
            <Badge variant="compatible" size="sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{activeVehicle.connectorType} PORT</span>
            </Badge>
            {activeVehicle.variant && (
              <span className="text-xs text-gray-400 font-mono">
                {activeVehicle.variant}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {activeVehicle.brand} {activeVehicle.model}
            </h2>
            <p className="text-xs text-gray-400">
              {activeVehicle.nickname ? `"${activeVehicle.nickname}" • ` : ''}
              {activeVehicle.year} Edition • {activeVehicle.color || 'Standard Finish'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs pt-2">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 font-mono uppercase block">Battery Pack</span>
              <span className="text-base font-bold text-white font-mono">
                {activeVehicle.batteryCapacityKwh} <span className="text-xs font-normal text-gray-400">kWh</span>
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 font-mono uppercase block">Max DC Power</span>
              <span className="text-base font-bold text-[#00FF66] font-mono">
                {activeVehicle.maxDcKw || activeVehicle.maxAcKw} <span className="text-xs font-normal text-gray-400">kW</span>
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 font-mono uppercase block">Factory Range</span>
              <span className="text-base font-bold text-white font-mono">
                {activeVehicle.claimedRangeKm} <span className="text-xs font-normal text-gray-400">km</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Range & Battery Spotlight */}
        <div className="md:col-span-5 p-5 rounded-2xl bg-[#12121B] border border-white/15 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-[#00FF66]" />
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider">
                State of Charge
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-[#00FF66]">
              {currentBattery}% SoC
            </span>
          </div>

          {/* Quick Progress Bar */}
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                currentBattery <= 20
                  ? 'bg-red-500 shadow-[0_0_10px_#EF4444]'
                  : currentBattery <= 40
                  ? 'bg-amber-400 shadow-[0_0_10px_#F59E0B]'
                  : 'bg-gradient-to-r from-[#00FF66] to-cyan-400 shadow-[0_0_12px_rgba(0,255,102,0.4)]'
              }`}
              style={{ width: `${currentBattery}%` }}
            />
          </div>

          <div className="flex items-baseline justify-between pt-2 border-t border-white/10">
            <div>
              <span className="text-[10px] text-gray-400 block font-mono">Estimated Range:</span>
              <span className="text-2xl font-black text-white tracking-tight">
                ~{estimatedRangeKm !== null ? estimatedRangeKm : activeVehicle.claimedRangeKm}{' '}
                <span className="text-xs font-normal text-gray-400">km</span>
              </span>
            </div>

            <Badge variant={isEmpiricalRange ? 'neon' : 'neutral'} size="sm">
              {isEmpiricalRange ? '✓ Empirical Calibrated' : 'Factory WLTP'}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
};
