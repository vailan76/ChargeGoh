'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { fetchNearbyStations, searchLocationGeocoding } from '@/lib/services/charging-station-service';
import {
  calculateRangeAssessment,
  rankStationsForVehicle,
  getBestStationMatch,
  RankedStation,
} from '@/lib/services/smart-discovery-engine';
import {
  calculateChargingTime,
  assessTripFeasibility,
  calculateCommuteEstimate,
  generateSmartInsights,
  ChargingTimeEstimate,
  TripFeasibilityResult,
} from '@/lib/services/smart-charging-engine';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
  Zap,
  Battery,
  BatteryCharging,
  MapPin,
  Navigation,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Car,
  Bike,
  ShieldCheck,
  ArrowRight,
  Compass,
  Bookmark,
  Calendar,
  Layers,
} from 'lucide-react';

export default function SmartChargingPage() {
  const { user, activeVehicle, performanceRecords } = useEV();
  const isBike = isTwoWheeler(activeVehicle);
  const healthSummary = buildEVHealthSummary(performanceRecords);

  // User Planning Form State
  const [currentBattery, setCurrentBattery] = useState<number>(35);
  const [targetBattery, setTargetBattery] = useState<number>(80);
  const [destination, setDestination] = useState<string>('');
  const [destinationDistanceKm, setDestinationDistanceKm] = useState<number>(0);
  const [departureTime, setDepartureTime] = useState<string>('');
  const [desiredArrivalBattery, setDesiredArrivalBattery] = useState<number>(20);
  const [dailyCommuteKm, setDailyCommuteKm] = useState<string>('32');
  const [isCommuteEnabled, setIsCommuteEnabled] = useState<boolean>(false);

  // Calculation & Output State
  const [stations, setStations] = useState<any[]>([]);
  const [isPlanning, setIsPlanning] = useState<boolean>(false);
  const [hasPlanned, setHasPlanned] = useState<boolean>(false);
  const [savedPlans, setSavedPlans] = useState<any[]>([]);
  const [isSavingPlan, setIsSavingPlan] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>('');

  // 1. Calculate Real-World Range Assessment
  const rangeAssessment = useMemo(() => {
    return calculateRangeAssessment(
      activeVehicle,
      currentBattery,
      healthSummary.avgDistancePerPercent
    );
  }, [activeVehicle, currentBattery, healthSummary.avgDistancePerPercent]);

  // 2. Fetch nearby stations on load (Panaji default hub)
  useEffect(() => {
    async function load() {
      const res = await fetchNearbyStations(15.4909, 73.8278, 30);
      setStations(res.stations || []);
    }
    load();
  }, []);

  // 3. Load user's saved plans from Supabase
  useEffect(() => {
    async function fetchPlans() {
      if (!user) return;
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('charging_plans')
          .select('*')
          .order('created_at', { ascending: false });
        if (data) setSavedPlans(data);
      } catch (err) {
        console.error('Could not load charging plans:', err);
      }
    }
    fetchPlans();
  }, [user]);

  // 4. Rank stations for the active EV and find best match
  const rankedStations = useMemo(() => {
    return rankStationsForVehicle(stations, activeVehicle, rangeAssessment, 'best_match');
  }, [stations, activeVehicle, rangeAssessment]);

  const bestStation = useMemo(() => {
    return getBestStationMatch(rankedStations);
  }, [rankedStations]);

  // 5. Calculate Charging Time Physics
  const chargingTimeEstimate = useMemo(() => {
    return calculateChargingTime(
      activeVehicle,
      bestStation?.station || null,
      currentBattery,
      targetBattery
    );
  }, [activeVehicle, bestStation, currentBattery, targetBattery]);

  // 6. Assess Trip Feasibility
  const tripFeasibility = useMemo(() => {
    return assessTripFeasibility(
      activeVehicle,
      currentBattery,
      destinationDistanceKm,
      rangeAssessment.estimatedRemainingKm,
      rangeAssessment.safePlanningBufferKm
    );
  }, [activeVehicle, currentBattery, destinationDistanceKm, rangeAssessment]);

  // 7. Daily Commute Estimate
  const commuteEstimate = useMemo(() => {
    const km = parseFloat(dailyCommuteKm);
    return isCommuteEnabled && !isNaN(km)
      ? calculateCommuteEstimate(rangeAssessment.estimatedRemainingKm, km)
      : null;
  }, [rangeAssessment.estimatedRemainingKm, dailyCommuteKm, isCommuteEnabled]);

  // 8. Grounded Smart Insights
  const smartInsights = useMemo(() => {
    return generateSmartInsights(activeVehicle, healthSummary, currentBattery);
  }, [activeVehicle, healthSummary, currentBattery]);

  // Plan My Charge Submission Handler
  const handlePlanMyCharge = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlanning(true);

    if (destination.trim()) {
      const geo = await searchLocationGeocoding(destination.trim());
      if (geo) {
        // Approximate distance from current hub
        const dist = Math.round(
          Math.hypot(geo.lat - 15.4909, geo.lng - 73.8278) * 111
        );
        setDestinationDistanceKm(Math.max(5, dist));
      } else {
        setDestinationDistanceKm(25); // Default regional distance
      }
    } else {
      setDestinationDistanceKm(0);
    }

    setTimeout(() => {
      setIsPlanning(false);
      setHasPlanned(true);
    }, 300);
  };

  // Save Charging Plan Handler
  const handleSavePlan = async () => {
    if (!user) return;
    setIsSavingPlan(true);
    setSaveSuccessMsg('');

    try {
      const supabase = createClient();
      const planPayload = {
        user_id: user.id,
        vehicle_id: activeVehicle?.id || null,
        title: destination ? `Trip to ${destination}` : `Charge to ${targetBattery}%`,
        origin: 'Current Location',
        destination: destination.trim() || 'Local Area',
        starting_battery_percent: currentBattery,
        target_battery_percent: targetBattery,
        desired_arrival_battery_percent: desiredArrivalBattery,
        estimated_charge_time_minutes: chargingTimeEstimate.estimatedMinutes,
        recommended_station_id: bestStation?.station.id || null,
        recommended_station_name: bestStation?.station.name || 'Nearby Recommended Charger',
      };

      const { data, error } = await supabase
        .from('charging_plans')
        .insert([planPayload])
        .select();

      if (!error && data) {
        setSavedPlans((prev) => [data[0], ...prev]);
        setSaveSuccessMsg('Charging plan saved to your account!');
      }
    } catch (err) {
      console.error('Error saving plan:', err);
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleGetDirections = () => {
    if (!bestStation) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${bestStation.station.latitude},${bestStation.station.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const batteryPresets = [20, 40, 60, 80, 90, 100];

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="neon" size="sm">
              PHASE 7 SMART PLANNER
            </Badge>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
              DETERMINISTIC PHYSICS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Smart Charging
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Plan your next charge based on your EV, battery and journey.
          </p>
        </div>

        {/* Selected EV Context Bar */}
        {activeVehicle ? (
          <div className="p-3 rounded-2xl bg-[#0D0D14] border border-white/10 flex items-center gap-3 self-start sm:self-auto text-xs">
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
              <p className="text-[10px] text-gray-400 font-mono">
                Current: <strong className="text-white">{currentBattery}%</strong> • Est. Range:{' '}
                <strong className="text-[#00FF66]">~{rangeAssessment.estimatedRemainingKm} km</strong>
              </p>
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

      {/* 2. Planning Input Form */}
      <Card className="p-5 sm:p-7 bg-[#0D0D14] border-white/15 space-y-6">
        <form onSubmit={handlePlanMyCharge} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Current & Target Battery Sliders */}
            <div className="space-y-4">
              {/* Current Battery */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400 uppercase text-[10px]">Current Battery</span>
                  <span className="text-[#00FF66] font-bold text-sm">
                    {currentBattery}% (~{rangeAssessment.estimatedRemainingKm} km)
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="95"
                  step="1"
                  value={currentBattery}
                  onChange={(e) => setCurrentBattery(Number(e.target.value))}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00FF66]"
                />
                <p className="text-[10px] text-gray-500 font-mono">
                  {rangeAssessment.isFallbackRange
                    ? 'Based on vehicle specifications'
                    : 'Based on your driving history'}
                </p>
              </div>

              {/* Target Battery */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400 uppercase text-[10px]">Target Battery</span>
                  <span className="text-white font-bold text-sm">{targetBattery}%</span>
                </div>
                <input
                  type="range"
                  min={Math.min(currentBattery + 5, 95)}
                  max="100"
                  step="1"
                  value={targetBattery}
                  onChange={(e) => setTargetBattery(Number(e.target.value))}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00FF66]"
                />

                {/* Preset Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-mono text-gray-500 mr-1">Presets:</span>
                  {batteryPresets.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      disabled={pct <= currentBattery}
                      onClick={() => setTargetBattery(pct)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-mono transition-all ${
                        targetBattery === pct
                          ? 'bg-[#00FF66] text-[#070709] font-bold shadow-[0_0_10px_rgba(0,255,102,0.2)]'
                          : pct <= currentBattery
                          ? 'bg-white/5 text-gray-600 opacity-40 cursor-not-allowed'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-gray-400 font-mono mt-1">
                  For everyday driving, a lower target (e.g. 80%) may be sufficient.
                </p>
              </div>
            </div>

            {/* Right: Optional Destination & Commute */}
            <div className="space-y-4">
              <Input
                label="Destination (Optional)"
                placeholder="Where are you going? (e.g. Margao, Panaji, Bengaluru)"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Departure Time (Optional)"
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                />
                <Input
                  label="Desired Arrival Battery"
                  type="number"
                  placeholder="20%"
                  value={String(desiredArrivalBattery)}
                  onChange={(e) => setDesiredArrivalBattery(Number(e.target.value))}
                />
              </div>

              {/* Optional Daily Commute Toggle */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Daily Commute Mode</span>
                  <input
                    type="checkbox"
                    checked={isCommuteEnabled}
                    onChange={(e) => setIsCommuteEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#00FF66] rounded cursor-pointer"
                  />
                </div>
                {isCommuteEnabled && (
                  <div className="space-y-1 pt-1 animate-in fade-in">
                    <Input
                      label="Typical Daily Distance (km/day)"
                      value={dailyCommuteKm}
                      onChange={(e) => setDailyCommuteKm(e.target.value)}
                    />
                    {commuteEstimate && (
                      <p className="text-[11px] text-[#00FF66] font-mono">
                        {commuteEstimate.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex justify-end pt-2 border-t border-white/10">
            <Button
              type="submit"
              variant="neon"
              size="lg"
              disabled={isPlanning}
              className="px-8 rounded-2xl font-bold"
              rightIcon={<Sparkles className="w-4 h-4" />}
            >
              {isPlanning ? 'Analyzing Journey...' : 'Plan My Charge'}
            </Button>
          </div>
        </form>
      </Card>

      {/* 3. YOUR RECOMMENDED PLAN (Generated output) */}
      {(hasPlanned || true) && bestStation && (
        <Card className="p-6 sm:p-8 bg-[#0D0D14] border-[#00FF66]/40 shadow-[0_0_35px_rgba(0,255,102,0.15)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#00FF66] text-[#070709] font-bold">
                <BatteryCharging className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FF66] font-bold block">
                  SMART CHARGING PLAN
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  YOUR RECOMMENDED PLAN
                </h2>
              </div>
            </div>

            <Badge variant="compatible" size="md">
              🔋 Charge from {currentBattery}% → {targetBattery}%
            </Badge>
          </div>

          {/* Plan Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Charger Recommendation Details */}
            <div className="p-5 rounded-2xl bg-[#121218] border border-white/10 space-y-3">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                📍 Recommended Charger
              </span>
              <div>
                <h3 className="text-lg font-bold text-white">{bestStation.station.name}</h3>
                <p className="text-xs text-gray-400 font-mono mt-0.5">
                  {bestStation.station.operator} • {bestStation.station.address} (
                  {bestStation.station.distanceKm} km away)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 font-mono">
                <div className="p-2.5 rounded-xl bg-white/5">
                  <span className="text-gray-400 text-[10px] uppercase block">Compatibility</span>
                  <span className="text-[#00FF66] font-bold">🟢 Confirmed Compatible</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5">
                  <span className="text-gray-400 text-[10px] uppercase block">Speed & Power</span>
                  <span className="text-white font-bold">
                    {bestStation.maxPowerKw} kW ({bestStation.speedCategory})
                  </span>
                </div>
              </div>
            </div>

            {/* Charging Time & Journey Feasibility */}
            <div className="p-5 rounded-2xl bg-[#121218] border border-white/10 space-y-3">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                ⏱️ Estimated Charging Duration
              </span>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#00FF66] font-mono">
                  ~{chargingTimeEstimate.estimatedMinutes} mins
                </span>
                <span className="text-xs font-mono text-gray-400">
                  (+{chargingTimeEstimate.energyAddedKwh} kWh)
                </span>
              </div>

              <p className="text-[11px] text-gray-400 leading-relaxed font-mono">
                {chargingTimeEstimate.disclaimer}
              </p>

              {/* Trip Feasibility Badge */}
              <div
                className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  tripFeasibility.isDirectJourney
                    ? 'bg-[#00FF66]/10 border-[#00FF66]/30 text-[#00FF66]'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                }`}
              >
                {tripFeasibility.isDirectJourney ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{tripFeasibility.explanation}</span>
              </div>
            </div>
          </div>

          {/* Pricing Notice */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-gray-400 flex items-center justify-between">
            <span className="font-mono text-[11px]">Tariff & Cost Estimation:</span>
            <span className="text-gray-300 font-mono text-xs">Pricing unavailable</span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGetDirections}
                leftIcon={<Navigation className="w-4 h-4" />}
              >
                Get Directions
              </Button>

              <Link href={`/dashboard/chargers/${bestStation.station.id}`}>
                <Button variant="ghost" size="sm">
                  View Charger
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {saveSuccessMsg && (
                <span className="text-xs font-mono text-[#00FF66]">{saveSuccessMsg}</span>
              )}
              <Button
                variant="neon"
                size="sm"
                disabled={isSavingPlan}
                onClick={handleSavePlan}
                leftIcon={<Bookmark className="w-4 h-4" />}
              >
                {isSavingPlan ? 'Saving Plan...' : 'Save Charging Plan'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* 4. Smart Insights grounded in actual records */}
      <Card className="p-6 bg-[#0D0D12] border-white/15 space-y-3">
        <div className="flex items-center gap-2 text-white">
          <Sparkles className="w-4 h-4 text-[#00FF66]" />
          <h3 className="text-sm font-bold">Smart EV Insights</h3>
        </div>

        <div className="space-y-2">
          {smartInsights.map((insight, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-300 flex items-start gap-2.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0 mt-0.5" />
              <span>{insight}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* 5. Saved Plans List */}
      {savedPlans.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
            Your Saved Charging Plans
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedPlans.map((plan) => (
              <Card key={plan.id} className="p-4 bg-[#0D0D14] border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">{plan.title}</h4>
                  <Badge variant="compatible" size="sm">
                    {plan.target_battery_percent}% Target
                  </Badge>
                </div>
                <p className="text-gray-400 font-mono text-[11px]">
                  Station: {plan.recommended_station_name} • Est. Time:{' '}
                  {plan.estimated_charge_time_minutes} mins
                </p>
                <div className="flex justify-between items-center pt-2 border-t border-white/10 text-[10px] text-gray-500 font-mono">
                  <span>Destination: {plan.destination}</span>
                  <span>{new Date(plan.created_at).toLocaleDateString()}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
