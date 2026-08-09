'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useEV } from '@/lib/context/ev-context';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import {
  calculateRangeAssessment,
  rankStationsForVehicle,
  getBestStationMatch,
  RankedStation,
} from '@/lib/services/smart-discovery-engine';
import { fetchNearbyStations } from '@/lib/services/charging-station-service';
import { createClient } from '@/lib/supabase/client';

import { DashboardHero } from '@/components/dashboard/DashboardHero';
import { DashboardQuickActions } from '@/components/dashboard/DashboardQuickActions';
import { DashboardBatteryCard } from '@/components/dashboard/DashboardBatteryCard';
import { DashboardSmartChargingCard } from '@/components/dashboard/DashboardSmartChargingCard';
import { DashboardBestChargerCard } from '@/components/dashboard/DashboardBestChargerCard';
import { DashboardRangeInsightCard } from '@/components/dashboard/DashboardRangeInsightCard';
import { DashboardWeeklyPerformanceCard } from '@/components/dashboard/DashboardWeeklyPerformanceCard';
import { DashboardEvHealthCard } from '@/components/dashboard/DashboardEvHealthCard';
import { DashboardUpcomingTripCard } from '@/components/dashboard/DashboardUpcomingTripCard';
import { DashboardAiInsightCard } from '@/components/dashboard/DashboardAiInsightCard';

export default function DashboardPage() {
  const {
    user,
    vehicles,
    activeVehicle,
    setActiveVehicleId,
    performanceRecords,
  } = useEV();

  // 1. Live State & Battery Level (Initialized from latest record or default 72%)
  const latestRecord = performanceRecords.length > 0 ? performanceRecords[0] : null;
  const initialBattery = latestRecord ? latestRecord.endingBatteryPercent : 72;
  const [currentBattery, setCurrentBattery] = useState<number>(initialBattery);

  // 2. Health & Empirical Range Summary
  const healthSummary = useMemo(() => {
    return buildEVHealthSummary(performanceRecords);
  }, [performanceRecords]);

  const rangeAssessment = useMemo(() => {
    return calculateRangeAssessment(
      activeVehicle,
      currentBattery,
      healthSummary.avgDistancePerPercent
    );
  }, [activeVehicle, currentBattery, healthSummary]);

  // 3. Nearby Charging Stations & Vehicle-Specific Ranking
  const [stations, setStations] = useState<any[]>([]);
  const [isLoadingStations, setIsLoadingStations] = useState<boolean>(true);
  const [userLat, setUserLat] = useState<number>(15.4909);
  const [userLng, setUserLng] = useState<number>(73.8278);

  useEffect(() => {
    // Attempt GPS or fallback to regional center
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLat(pos.coords.latitude);
          setUserLng(pos.coords.longitude);
        },
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadStations() {
      setIsLoadingStations(true);
      try {
        const data = await fetchNearbyStations(userLat, userLng, 25);
        if (isMounted) {
          setStations(data.stations || []);
        }
      } catch (err) {
        console.error('Error fetching dashboard nearby chargers:', err);
      } finally {
        if (isMounted) {
          setIsLoadingStations(false);
        }
      }
    }
    loadStations();
    return () => {
      isMounted = false;
    };
  }, [userLat, userLng]);

  // Dynamically rank stations for the currently active vehicle
  const bestStationMatch: RankedStation | null = useMemo(() => {
    if (!activeVehicle || stations.length === 0) return null;
    const ranked = rankStationsForVehicle(stations, activeVehicle, rangeAssessment, 'best_match');
    return getBestStationMatch(ranked);
  }, [stations, activeVehicle, rangeAssessment]);

  // 4. Load Saved Trips for Upcoming Trip Card
  const [latestTrip, setLatestTrip] = useState<any | null>(null);

  useEffect(() => {
    async function loadSavedTrips() {
      if (!user) return;
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('saved_trips')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1);

        if (data && data.length > 0) {
          setLatestTrip(data[0]);
        }
      } catch (err) {
        console.error('Error loading saved trips for dashboard:', err);
      }
    }
    loadSavedTrips();
  }, [user]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300 pb-12">
      {/* 1. Dashboard Hero & Multi-EV Selector */}
      <DashboardHero
        user={user}
        activeVehicle={activeVehicle}
        vehicles={vehicles}
        onSelectVehicle={setActiveVehicleId}
        currentBattery={currentBattery}
        estimatedRangeKm={rangeAssessment.estimatedRemainingKm}
        isEmpiricalRange={!rangeAssessment.isFallbackRange}
      />

      {/* 2. Main Quick Actions Bar */}
      <DashboardQuickActions />

      {/* 3. Primary Metrics Grid: Battery Card & Smart Charging */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <DashboardBatteryCard
            activeVehicle={activeVehicle}
            currentBattery={currentBattery}
            onBatteryChange={setCurrentBattery}
            estimatedRangeKm={rangeAssessment.estimatedRemainingKm}
            isEmpiricalRange={!rangeAssessment.isFallbackRange}
          />
        </div>
        <div className="lg:col-span-6">
          <DashboardSmartChargingCard
            activeVehicle={activeVehicle}
            currentBattery={currentBattery}
            estimatedRangeKm={rangeAssessment.estimatedRemainingKm}
          />
        </div>
      </div>

      {/* 4. Secondary Grid: Best Charger & Range Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <DashboardBestChargerCard
            activeVehicle={activeVehicle}
            bestStation={bestStationMatch}
            isLoading={isLoadingStations}
          />
        </div>
        <div className="lg:col-span-6">
          <DashboardRangeInsightCard
            activeVehicle={activeVehicle}
            currentBattery={currentBattery}
            healthSummary={healthSummary}
            estimatedRangeKm={rangeAssessment.estimatedRemainingKm}
            safeBufferKm={rangeAssessment.safePlanningBufferKm}
          />
        </div>
      </div>

      {/* 5. Performance & Weekly Telemetry Section with Chart */}
      <DashboardWeeklyPerformanceCard records={performanceRecords} />

      {/* 6. Tertiary Grid: EV Health Trend, Upcoming Trip & ChargeGoh AI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardEvHealthCard healthSummary={healthSummary} />
        <DashboardUpcomingTripCard latestTrip={latestTrip} />
        <DashboardAiInsightCard
          activeVehicle={activeVehicle}
          currentBattery={currentBattery}
          estimatedRangeKm={rangeAssessment.estimatedRemainingKm}
          healthSummary={healthSummary}
          bestStation={bestStationMatch}
        />
      </div>
    </div>
  );
}
