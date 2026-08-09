'use client';

import React, { useState } from 'react';
import { ChargerFilterState } from '@/lib/types/charging';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import {
  Search,
  Locate,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
} from 'lucide-react';

interface ChargerFiltersBarProps {
  filters: ChargerFilterState;
  onFilterChange: (updated: Partial<ChargerFilterState>) => void;
  onSearchLocation: (query: string) => void;
  onUseCurrentLocation: () => void;
  isGeocoding: boolean;
  totalStationsCount: number;
  compatibleCount: number;
}

export const ChargerFiltersBar: React.FC<ChargerFiltersBarProps> = ({
  filters,
  onFilterChange,
  onSearchLocation,
  onUseCurrentLocation,
  isGeocoding,
  totalStationsCount,
  compatibleCount,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchLocation(searchQuery.trim());
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Search Bar & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <Input
            placeholder="Search city, area, or landmark (e.g. Panaji, Margao, Bengaluru, Mumbai)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-gray-400" />}
            className="flex-1"
          />
          <Button
            type="submit"
            variant="neon"
            size="md"
            isLoading={isGeocoding}
            className="shrink-0"
          >
            Search
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onUseCurrentLocation}
          leftIcon={<Locate className="w-4 h-4 text-[#00FF66]" />}
          className="shrink-0 border-white/15 hover:border-[#00FF66]"
        >
          My GPS Location
        </Button>
      </div>

      {/* Filter Control Bar */}
      <div className="p-3 rounded-2xl bg-[#0D0D14] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Compatibility Selector */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-[11px] font-mono">Compatibility:</span>
          <select
            value={filters.compatibility}
            onChange={(e) =>
              onFilterChange({
                compatibility: e.target.value as any,
                showOnlyCompatible: e.target.value === 'compatible_only',
              })
            }
            aria-label="Filter by compatibility"
            className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-semibold focus:outline-none focus:border-[#00FF66]"
          >
            <option value="all">🌐 All Real Chargers ({totalStationsCount})</option>
            <option value="compatible_only">🟢 Confirmed Compatible ({compatibleCount})</option>
            <option value="uncertain_only">🟡 Compatibility Uncertain</option>
            <option value="incompatible_only">🔴 Not Compatible</option>
          </select>
        </div>

        {/* Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Speed Filter */}
          <select
            value={filters.speed}
            onChange={(e) => onFilterChange({ speed: e.target.value as any })}
            aria-label="Filter by Charging Speed"
            className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300 focus:outline-none focus:border-[#00FF66]"
          >
            <option value="all">⚡ All Speeds</option>
            <option value="dc_fast">⚡ DC Fast (50+ kW)</option>
            <option value="ultra_fast">🚀 Ultra Fast (150+ kW)</option>
            <option value="ac_slow">🔌 AC Standard (3.3-22 kW)</option>
          </select>

          {/* Distance Radius */}
          <select
            value={filters.maxDistanceKm}
            onChange={(e) => onFilterChange({ maxDistanceKm: Number(e.target.value) })}
            aria-label="Filter by Distance Radius"
            className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300 focus:outline-none focus:border-[#00FF66]"
          >
            <option value={5}>📍 Within 5 km</option>
            <option value={10}>📍 Within 10 km</option>
            <option value={25}>📍 Within 25 km</option>
            <option value={50}>📍 Within 50 km</option>
          </select>

          {/* Sorting */}
          <select
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
            aria-label="Sort charging stations"
            className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#00FF66] font-semibold focus:outline-none focus:border-[#00FF66]"
          >
            <option value="recommended">⭐ Recommended (Compatible First)</option>
            <option value="distance">📍 Nearest Distance</option>
            <option value="power">⚡ Fastest Charging Speed</option>
          </select>
        </div>
      </div>
    </div>
  );
};
