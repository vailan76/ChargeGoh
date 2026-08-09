'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEV } from '@/lib/context/ev-context';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { fetchNearbyStations, searchLocationGeocoding } from '@/lib/services/charging-station-service';
import {
  calculateTripRoute,
  generateEvTripPlan,
  EvTripPlan,
  RouteStop,
} from '@/lib/services/routing-service';
import { ChargingMap } from '@/components/chargers/ChargingMap';
import { ChargingStationDetailsModal } from '@/components/chargers/ChargingStationDetailsModal';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
  MapPin,
  Navigation,
  Compass,
  Zap,
  Battery,
  BatteryCharging,
  Clock,
  Car,
  Bike,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Locate,
  Info,
} from 'lucide-react';

export default function TripPlannerPage() {
  const router = useRouter();
  const { user, activeVehicle, performanceRecords } = useEV();
  const isBike = isTwoWheeler(activeVehicle);
  const healthSummary = buildEVHealthSummary(performanceRecords);

  // Form Inputs
  const [startQuery, setStartQuery] = useState<string>('Current Location');
  const [destinationQuery, setDestinationQuery] = useState<string>('Margao');
  const [currentBattery, setCurrentBattery] = useState<number>(65);
  const [desiredArrivalBattery, setDesiredArrivalBattery] = useState<number>(20);
  const [userLat, setUserLat] = useState<number>(15.4909);
  const [userLng, setUserLng] = useState<number>(73.8278);

  // Planning State
  const [isPlanning, setIsPlanning] = useState<boolean>(false);
  const [stations, setStations] = useState<any[]>([]);
  const [tripPlan, setTripPlan] = useState<EvTripPlan | null>(null);
  const [selectedStation, setSelectedStation] = useState<any | null>(null);
  const [isStationModalOpen, setIsStationModalOpen] = useState<boolean>(false);

  // Saved Trips State
  const [savedTrips, setSavedTrips] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>('');
  const [planError, setPlanError] = useState<string | null>(null);

  // 1. Fetch stations on load
  useEffect(() => {
    async function loadStations() {
      const res = await fetchNearbyStations(userLat, userLng, 40);
      setStations(res.stations || []);
    }
    loadStations();
  }, [userLat, userLng]);

  // 2. Fetch saved trips from Supabase
  useEffect(() => {
    async function fetchSavedTrips() {
      if (!user) return;
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('saved_trips')
          .select('*')
          .order('created_at', { ascending: false });
        if (data) setSavedTrips(data);
      } catch (err) {
        console.error('Error fetching saved trips:', err);
      }
    }
    fetchSavedTrips();
  }, [user]);

  // GPS Location handler
  const handleUseGps = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLat(pos.coords.latitude);
          setUserLng(pos.coords.longitude);
          setStartQuery(`GPS (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`);
        },
        () => {
          setStartQuery('Panaji, Goa');
        }
      );
    }
  };

  // Plan Trip Execution
  const handlePlanTrip = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!destinationQuery.trim()) {
      setPlanError('Please enter a destination.');
      return;
    }

    setIsPlanning(true);
    setPlanError(null);
    setSaveSuccessMsg('');

    try {
      const routeData = await calculateTripRoute(startQuery, destinationQuery, userLat, userLng);

      if (!routeData) {
        setPlanError(`Could not calculate driving route to "${destinationQuery}". Please check the spelling or try a nearby hub.`);
        setIsPlanning(false);
        return;
      }

      const plan = generateEvTripPlan(
        activeVehicle,
        currentBattery,
        routeData,
        stations,
        healthSummary.avgDistancePerPercent
      );

      setTripPlan(plan);
    } catch (err: any) {
      setPlanError('Route could not be calculated. Please try again.');
    } finally {
      setIsPlanning(false);
    }
  };

  // Run initial plan once active vehicle is loaded
  useEffect(() => {
    if (activeVehicle && !tripPlan) {
      handlePlanTrip();
    }
  }, [activeVehicle]);

  // Save Trip to Supabase
  const handleSaveTrip = async () => {
    if (!user || !tripPlan) return;
    setIsSaving(true);
    setSaveSuccessMsg('');

    try {
      const supabase = createClient();
      const payload = {
        user_id: user.id,
        vehicle_id: activeVehicle?.id || null,
        title: `${tripPlan.originName} → ${tripPlan.destinationName}`,
        origin: tripPlan.originName,
        destination: tripPlan.destinationName,
        distance_km: tripPlan.distanceKm,
        estimated_travel_time_minutes: tripPlan.estimatedTravelTimeMinutes,
        starting_battery_percent: tripPlan.startingBatteryPercent,
        estimated_arrival_battery_percent: tripPlan.estimatedArrivalBatteryPercent,
        charging_stops_count: tripPlan.chargingStops.length,
        stops_data: tripPlan.chargingStops,
      };

      const { data, error } = await supabase
        .from('saved_trips')
        .insert([payload])
        .select();

      if (!error && data) {
        setSavedTrips((prev) => [data[0], ...prev]);
        setSaveSuccessMsg('Trip saved to your private dashboard!');
      }
    } catch (err) {
      console.error('Error saving trip:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const sampleDestinations = ['Margao', 'Panaji', 'Vasco', 'Mapusa', 'Ponda', 'Pune', 'Bengaluru'];

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-2">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="neon" size="sm">
              PHASE 9 TRIP PLANNER
            </Badge>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
              ROAD ROUTING & STOPS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Plan your EV trip
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Find compatible charging stops along your journey.
          </p>
        </div>

        {/* Selected EV Context Bar */}
        {activeVehicle ? (
          <div className="p-3 rounded-2xl bg-[#0D0D14] border border-white/10 flex items-center gap-3 text-xs self-start sm:self-auto">
            <div className="w-8 h-8 rounded-xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold">
              {isBike ? <Bike className="w-4 h-4" /> : <Car className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white">
                  {activeVehicle.brand} {activeVehicle.model}
                </span>
                <span className="text-[10px] font-mono text-[#00FF66]">
                  {activeVehicle.connectorType}
                </span>
              </div>
              <Link href="/dashboard/my-ev" className="text-[10px] text-gray-400 hover:text-[#00FF66] font-mono">
                Change Vehicle →
              </Link>
            </div>
          </div>
        ) : (
          <Link href="/onboarding">
            <Button variant="neon" size="sm">
              + Setup My EV
            </Button>
          </Link>
        )}
      </div>

      {/* 2. Planning Form */}
      <Card className="p-5 sm:p-7 bg-[#0D0D14] border-white/15 space-y-6">
        <form onSubmit={handlePlanTrip} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start Location */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
                Starting Point
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={startQuery}
                  onChange={(e) => setStartQuery(e.target.value)}
                  placeholder="Enter start location or use GPS"
                  className="w-full bg-[#12121A] border border-white/15 focus:border-[#00FF66] rounded-2xl pl-10 pr-12 py-3 text-xs text-white placeholder-gray-500 focus:outline-none transition-colors"
                />
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={handleUseGps}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl bg-white/5 hover:bg-[#00FF66]/20 text-gray-300 hover:text-[#00FF66] transition-colors"
                  title="Use GPS location"
                >
                  <Locate className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Destination */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
                Destination
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={destinationQuery}
                  onChange={(e) => setDestinationQuery(e.target.value)}
                  placeholder="City, area, or landmark (e.g. Margao, Pune)"
                  className="w-full bg-[#12121A] border border-white/15 focus:border-[#00FF66] rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none transition-colors"
                  required
                />
                <Navigation className="w-4 h-4 text-[#00FF66] absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Quick Destination Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-mono text-gray-500 mr-1">Popular Hubs:</span>
            {sampleDestinations.map((city, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setDestinationQuery(city);
                }}
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-gray-300 hover:text-white transition-colors"
              >
                {city}
              </button>
            ))}
          </div>

          {/* Battery & Desired Arrival */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-gray-400 uppercase text-[10px]">Starting Battery</span>
                <span className="text-[#00FF66] font-bold text-sm">{currentBattery}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="1"
                value={currentBattery}
                onChange={(e) => setCurrentBattery(Number(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00FF66]"
              />
              <p className="text-[10px] text-gray-500 font-mono">
                {healthSummary.avgDistancePerPercent
                  ? 'Estimated from your recorded driving efficiency history'
                  : 'Derived from verified vehicle specifications'}
              </p>
            </div>

            <Input
              label="Desired Arrival Battery (Optional)"
              type="number"
              value={String(desiredArrivalBattery)}
              onChange={(e) => setDesiredArrivalBattery(Number(e.target.value))}
              placeholder="20%"
            />
          </div>

          {/* Error Message */}
          {planError && (
            <div className="p-3.5 rounded-xl bg-red-950/30 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{planError}</span>
            </div>
          )}

          {/* Action Button */}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="neon"
              size="lg"
              disabled={isPlanning}
              className="px-8 rounded-2xl font-bold"
              rightIcon={<Compass className="w-4 h-4" />}
            >
              {isPlanning ? 'Calculating Highway Route...' : 'Plan Trip'}
            </Button>
          </div>
        </form>
      </Card>

      {/* 3. YOUR TRIP Output Card */}
      {tripPlan && (
        <Card className="p-6 sm:p-8 bg-[#0D0D14] border-[#00FF66]/40 shadow-[0_0_35px_rgba(0,255,102,0.15)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FF66] font-bold block">
                TRIP SUMMARY
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                YOUR TRIP: {tripPlan.originName} → {tripPlan.destinationName}
              </h2>
            </div>

            <Badge
              variant={
                tripPlan.feasibilityState === 'DIRECT_TRIP_LIKELY'
                  ? 'compatible'
                  : tripPlan.feasibilityState === 'FEASIBILITY_UNCERTAIN'
                  ? 'partial'
                  : 'incompatible'
              }
              size="md"
            >
              {tripPlan.feasibilityState === 'DIRECT_TRIP_LIKELY'
                ? '🟢 Direct Trip Likely'
                : tripPlan.feasibilityState === 'FEASIBILITY_UNCERTAIN'
                ? '🟡 Feasibility Uncertain'
                : '🔴 Charging Stop Required'}
            </Badge>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-[#121218] border border-white/10 space-y-0.5">
              <span className="text-[10px] text-gray-400 uppercase block">Road Distance</span>
              <span className="text-white font-bold text-base">~{tripPlan.distanceKm} km</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#121218] border border-white/10 space-y-0.5">
              <span className="text-[10px] text-gray-400 uppercase block">Est. Travel Time</span>
              <span className="text-white font-bold text-base">
                ~{Math.floor(tripPlan.estimatedTravelTimeMinutes / 60)}h {tripPlan.estimatedTravelTimeMinutes % 60}m
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#121218] border border-white/10 space-y-0.5">
              <span className="text-[10px] text-gray-400 uppercase block">Starting Range</span>
              <span className="text-[#00FF66] font-bold text-base">~{tripPlan.startingRangeKm} km</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#121218] border border-white/10 space-y-0.5">
              <span className="text-[10px] text-gray-400 uppercase block">Est. Arrival Battery</span>
              <span className="text-cyan-400 font-bold text-base">
                {tripPlan.estimatedArrivalBatteryPercent !== null
                  ? `~${tripPlan.estimatedArrivalBatteryPercent}%`
                  : 'Uncertain'}
              </span>
            </div>
          </div>

          {/* Feasibility Explanation Banner */}
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-white block">{tripPlan.feasibilityLabel}</span>
              <p className="text-[11px] text-gray-400">{tripPlan.disclaimer}</p>
            </div>
          </div>

          {/* 4. Charging Stops Corridor */}
          {tripPlan.chargingStops.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Recommended Charging Stops ({tripPlan.chargingStops.length})
              </h3>

              <div className="space-y-3">
                {tripPlan.chargingStops.map((stop) => (
                  <div
                    key={stop.station.id}
                    className="p-5 rounded-2xl bg-[#121218] border border-white/10 hover:border-[#00FF66]/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-[#00FF66]/10 text-[#00FF66] font-mono text-[10px] font-bold">
                          STOP {stop.stopIndex}
                        </span>
                        <h4 className="font-bold text-white text-base">{stop.station.name}</h4>
                        <Badge variant="compatible" size="sm">
                          🟢 Confirmed Compatible
                        </Badge>
                      </div>

                      <p className="text-xs text-gray-400 font-mono">
                        {stop.station.operator} • {stop.station.address} •{' '}
                        <strong className="text-white font-mono">~{stop.routeDeviationKm} km off route</strong>
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-300 font-mono pt-1">
                        <span>
                          Plug: <strong className="text-[#00FF66]">{stop.station.connectors?.[0]?.type || 'CCS2'}</strong>
                        </span>
                        <span>•</span>
                        <span>Power: {stop.station.connectors?.[0]?.powerKw || 60} kW ({stop.speedCategory})</span>
                        <span>•</span>
                        <span>Charge: ~{stop.arrivalBatteryPercent}% → {stop.targetBatteryPercent}% (~{stop.estimatedChargeMinutes} mins)</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedStation(stop.station);
                          setIsStationModalOpen(true);
                        }}
                      >
                        View Charger
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const url = `https://www.google.com/maps/dir/?api=1&destination=${stop.station.latitude},${stop.station.longitude}`;
                          window.open(url, '_blank', 'noopener,noreferrer');
                        }}
                        leftIcon={<Navigation className="w-3.5 h-3.5" />}
                      >
                        Directions
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Map Route Preview */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Route Corridor Preview
            </h3>
            <div className="h-[320px] rounded-2xl overflow-hidden border border-white/15 shadow-xl relative">
              <ChargingMap
                userLat={tripPlan.originLat}
                userLng={tripPlan.originLng}
                userLocationName={tripPlan.originName}
                destination={{
                  name: tripPlan.destinationName,
                  lat: tripPlan.destinationLat,
                  lng: tripPlan.destinationLng,
                }}
                stations={tripPlan.chargingStops.map((s) => s.station)}
                activeVehicle={activeVehicle}
                onSelectStation={(st) => {
                  setSelectedStation(st);
                  setIsStationModalOpen(true);
                }}
                onRecenterUser={() => {}}
              />
            </div>
          </div>

          {/* 6. Action Integration Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Link href="/smart-charging">
                <Button
                  variant="neon"
                  size="md"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Use This Charging Plan
                </Button>
              </Link>

              <Link href="/dashboard/ai-assistant">
                <Button
                  variant="ghost"
                  size="md"
                  leftIcon={<Sparkles className="w-4 h-4 text-[#00FF66]" />}
                >
                  Explain My Trip with AI
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {saveSuccessMsg && (
                <span className="text-xs font-mono text-[#00FF66]">{saveSuccessMsg}</span>
              )}
              <Button
                variant="outline"
                size="md"
                disabled={isSaving}
                onClick={handleSaveTrip}
                leftIcon={<Bookmark className="w-4 h-4" />}
              >
                {isSaving ? 'Saving...' : 'Save Trip'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* 7. Recent Saved Trips List */}
      {savedTrips.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
            Recent Trips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedTrips.map((st) => (
              <Card key={st.id} className="p-4 bg-[#0D0D14] border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">{st.title}</h4>
                  <span className="text-[10px] font-mono text-gray-400">
                    {new Date(st.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-gray-400 font-mono">
                  <span>Distance: ~{st.distance_km} km</span>
                  <span>•</span>
                  <span>Stops: {st.charging_stops_count}</span>
                  <span>•</span>
                  <span>Start: {st.starting_battery_percent}%</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-end">
                  <Button
                    variant="glass"
                    size="sm"
                    onClick={() => {
                      setStartQuery(st.origin);
                      setDestinationQuery(st.destination);
                      handlePlanTrip();
                    }}
                    rightIcon={<RotateCcw className="w-3 h-3" />}
                  >
                    Plan Again
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Station Details Modal */}
      <ChargingStationDetailsModal
        station={selectedStation}
        activeVehicle={activeVehicle}
        isOpen={isStationModalOpen}
        onClose={() => setIsStationModalOpen(false)}
      />
    </div>
  );
}
