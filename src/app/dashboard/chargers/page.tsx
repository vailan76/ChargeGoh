'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useEV } from '@/lib/context/ev-context';
import {
  NormalizedStation,
  ChargerFilterState,
  CompatibilityResult,
} from '@/lib/types/charging';
import {
  fetchNearbyStations,
  searchLocationGeocoding,
} from '@/lib/services/charging-station-service';
import { checkChargerCompatibility } from '@/lib/services/compatibility-engine';
import {
  rankStationsForVehicle,
  getBestStationMatch,
  calculateRangeAssessment,
  RankedStation,
} from '@/lib/services/smart-discovery-engine';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { ChargingMap } from '@/components/chargers/ChargingMap';
import { ChargingStationCard } from '@/components/chargers/ChargingStationCard';
import { ChargingStationDetailsModal } from '@/components/chargers/ChargingStationDetailsModal';
import { SmartDiscoveryHeader } from '@/components/chargers/SmartDiscoveryHeader';
import { BestChargerCard } from '@/components/chargers/BestChargerCard';
import { UseThisChargerModal } from '@/components/chargers/UseThisChargerModal';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  MapPin,
  AlertCircle,
  AlertTriangle,
  Locate,
  RefreshCw,
  Zap,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const DEFAULT_COORDS = { lat: 15.4909, lng: 73.8278 };

export default function FindChargersPage() {
  const { activeVehicle, performanceRecords, favoriteChargers, recentlyUsedStationIds } = useEV();
  const summary = buildEVHealthSummary(performanceRecords);

  // Location & Navigation State
  const [userLat, setUserLat] = useState<number>(DEFAULT_COORDS.lat);
  const [userLng, setUserLng] = useState<number>(DEFAULT_COORDS.lng);
  const [locationName, setLocationName] = useState<string>('Panaji, Goa');
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [isLocationDenied, setIsLocationDenied] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Battery & Range Math State
  const [currentBatteryPercent, setCurrentBatteryPercent] = useState<number>(65);

  // Data & Ranking State
  const [stations, setStations] = useState<NormalizedStation[]>([]);
  const [isLoadingStations, setIsLoadingStations] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'best_match' | 'favorites' | 'nearest' | 'fastest' | 'compatible' | 'all'>('best_match');

  // Selected Station for Modals & Leaflet Focus
  const [selectedStation, setSelectedStation] = useState<NormalizedStation | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [useChargerData, setUseChargerData] = useState<RankedStation | null>(null);

  // Calculate real-world range feasibility
  const rangeAssessment = useMemo(() => {
    return calculateRangeAssessment(
      activeVehicle,
      currentBatteryPercent,
      summary.avgDistancePerPercent
    );
  }, [activeVehicle, currentBatteryPercent, summary.avgDistancePerPercent]);

  // Fetch stations for specific coordinates
  const loadStations = useCallback(async (lat: number, lng: number, radiusKm: number) => {
    setIsLoadingStations(true);
    setErrorMsg('');

    const res = await fetchNearbyStations(lat, lng, radiusKm);
    setIsLoadingStations(false);

    if (res.source === 'error') {
      setErrorMsg(res.warning || 'Unable to connect to charging station registry.');
      setStations([]);
    } else {
      setStations(res.stations);
    }
  }, []);

  // Request browser GPS location
  const requestLocation = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLocating(false);
          setIsLocationDenied(false);
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserLat(lat);
          setUserLng(lng);
          setMapZoom(14);
          setLocationName(`My Location (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
          setSelectedStation(null);
          loadStations(lat, lng, 25);
        },
        (err) => {
          setIsLocating(false);
          setIsLocationDenied(true);
          setLocationName('Panaji, Goa (Default)');
          setMapZoom(13);
          loadStations(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng, 25);
        },
        { timeout: 8000 }
      );
    } else {
      loadStations(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng, 25);
    }
  }, [loadStations]);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  // Destination Search Handler with Smart Auto-Centering
  const handleSearchDestination = async (dest: string) => {
    const trimmed = dest.trim();
    if (!trimmed) return;

    // Check if user is searching for a charger by name in loaded stations
    const matchedStation = stations.find((s) =>
      s.name.toLowerCase().includes(trimmed.toLowerCase()) ||
      s.operator.toLowerCase().includes(trimmed.toLowerCase())
    );

    if (matchedStation && matchedStation.latitude && matchedStation.longitude) {
      setSelectedStation(matchedStation);
      return;
    }

    setIsLoadingStations(true);
    setErrorMsg('');
    const geo = await searchLocationGeocoding(trimmed);
    if (geo) {
      setUserLat(geo.lat);
      setUserLng(geo.lng);
      setMapZoom(geo.zoom || 13);
      setLocationName(geo.displayName.split(',')[0]);
      setSelectedStation(null);
      await loadStations(geo.lat, geo.lng, 25);
    } else {
      setErrorMsg(`No location found for "${trimmed}". Try searching for a nearby city or area (e.g. Panaji, Margao, Bengaluru).`);
      setIsLoadingStations(false);
    }
  };

  const favoriteIds = useMemo(() => favoriteChargers.map((f) => f.stationId), [favoriteChargers]);

  // Rank all stations dynamically for the active vehicle & range feasibility with personalization
  const rankedStations = useMemo(() => {
    return rankStationsForVehicle(
      stations,
      activeVehicle,
      rangeAssessment,
      categoryFilter,
      favoriteIds,
      recentlyUsedStationIds
    );
  }, [stations, activeVehicle, rangeAssessment, categoryFilter, favoriteIds, recentlyUsedStationIds]);

  const bestMatch = useMemo(() => {
    return getBestStationMatch(rankedStations);
  }, [rankedStations]);

  return (
    <div className="space-y-6">
      {/* 1. Smart Discovery Header */}
      <SmartDiscoveryHeader
        currentBatteryPercent={currentBatteryPercent}
        onBatteryChange={setCurrentBatteryPercent}
        estimatedRemainingKm={rangeAssessment.estimatedRemainingKm}
        isFallbackRange={rangeAssessment.isFallbackRange}
        onUseCurrentLocation={requestLocation}
        onSearchDestination={handleSearchDestination}
        onFindBestChargers={() => loadStations(userLat, userLng, 25)}
        isLocating={isLocating}
        locationName={locationName}
        isLocationDenied={isLocationDenied}
      />

      {/* Error & Network Status Banner */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadStations(userLat, userLng, 25)}
            className="self-start sm:self-auto text-xs border-red-500/30 hover:border-red-500"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* 2. Top Highlighted Best Charger Match */}
      {bestMatch && categoryFilter === 'best_match' && (
        <BestChargerCard
          bestMatch={bestMatch}
          activeVehicle={activeVehicle}
          onOpenDetails={(st) => {
            setSelectedStation(st);
            setIsDetailsModalOpen(true);
          }}
          onUseCharger={(ranked) => setUseChargerData(ranked)}
        />
      )}

      {/* 3. Category & Filter Tabs */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 text-xs">
        <div className="flex items-center gap-1.5 shrink-0">
          {[
            { id: 'best_match', label: '⚡ Best Match' },
            { id: 'favorites', label: `⭐ Favorites (${favoriteChargers.length})` },
            { id: 'compatible', label: '🟢 Compatible' },
            { id: 'fastest', label: '🚀 Fastest' },
            { id: 'nearest', label: '📍 Nearest' },
            { id: 'all', label: '🌐 All Stations' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl font-bold font-mono transition-all ${
                categoryFilter === tab.id
                  ? 'bg-[#00FF66] text-[#070709] shadow-[0_0_15px_rgba(0,255,102,0.2)]'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-gray-400 font-mono text-[11px] shrink-0">
          {rankedStations.length} station{rankedStations.length === 1 ? '' : 's'} found
        </span>
      </div>

      {/* 4. Split Grid: Map View (7 cols) + Ranked Station Cards List (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaflet Map */}
        <div className="lg:col-span-7 h-[420px] lg:h-[620px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl relative">
          <ChargingMap
            userLat={userLat}
            userLng={userLng}
            mapZoom={mapZoom}
            searchLocationName={locationName}
            stations={stations}
            activeVehicle={activeVehicle}
            selectedStationId={selectedStation?.id}
            onSelectStation={(st) => setSelectedStation(st)}
            onRecenterUser={requestLocation}
            isLoading={isLoadingStations}
          />
        </div>

        {/* Station Cards List */}
        <div className="lg:col-span-5 space-y-3 max-h-[620px] overflow-y-auto pr-1">
          {isLoadingStations ? (
            <div className="p-8 rounded-2xl bg-[#0D0D14] border border-white/10 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-gray-400 font-mono">
                Finding chargers for your {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'EV'}...
              </p>
            </div>
          ) : rankedStations.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#0D0D14] border border-white/10 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
              <h3 className="text-base font-bold text-white">No compatible chargers found nearby.</h3>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                Try expanding your search area or switching the filter to view all public stations.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCategoryFilter('all')}
                className="text-xs"
              >
                View All Public Chargers
              </Button>
            </div>
          ) : (
            rankedStations.map((r) => (
              <div key={r.station.id} className="space-y-1.5">
                {!r.isWithinRange && (
                  <div className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>⚠ Outside estimated range (~{rangeAssessment.estimatedRemainingKm} km)</span>
                  </div>
                )}
                <ChargingStationCard
                  station={r.station}
                  activeVehicle={activeVehicle}
                  isSelected={selectedStation?.id === r.station.id}
                  onSelect={(st) => setSelectedStation(st)}
                  onOpenDetails={(st) => {
                    setSelectedStation(st);
                    setIsDetailsModalOpen(true);
                  }}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* 5. Station Details & Direct Routing Modal */}
      {selectedStation && isDetailsModalOpen && (
        <ChargingStationDetailsModal
          station={selectedStation}
          activeVehicle={activeVehicle}
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
        />
      )}

      {/* 6. Smart Charging Planner Quick Sheet */}
      {useChargerData && (
        <UseThisChargerModal
          rankedStation={useChargerData}
          activeVehicle={activeVehicle}
          isOpen={Boolean(useChargerData)}
          onClose={() => setUseChargerData(null)}
        />
      )}
    </div>
  );
}
