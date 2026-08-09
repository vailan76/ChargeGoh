import { EVVehicle, VehicleCategory } from '../types';
import { NormalizedStation, CompatibilityResult } from '../types/charging';
import { checkChargerCompatibility } from './compatibility-engine';

export type ChargingSpeedCategory = 'Slow' | 'Normal' | 'Fast' | 'Ultra Fast';

export interface RankedStation {
  station: NormalizedStation;
  compatibility: CompatibilityResult;
  speedCategory: ChargingSpeedCategory;
  maxPowerKw: number;
  rankingScore: number;
  isWithinRange: boolean;
  isWithinSafeBuffer: boolean;
  isFavorite?: boolean;
  isRecentlyUsed?: boolean;
  estimatedArrivalBatteryPercent?: number;
  reason: string;
}

export interface RangeSafetyAssessment {
  estimatedRemainingKm: number;
  safePlanningBufferKm: number;
  currentBatteryPercent: number;
  isFallbackRange: boolean;
}

/**
 * Normalizes charger power into standard speed tiers
 * Configurable thresholds:
 * - Slow: <= 3.3 kW (15A Domestic / standard portable)
 * - Normal: 3.4 kW - 22 kW (Destination AC & scooter fast hubs)
 * - Fast: 23 kW - 90 kW (Highway DC Fast)
 * - Ultra Fast: > 90 kW (High power supercharging)
 */
export function categorizeChargingSpeed(powerKw: number): ChargingSpeedCategory {
  if (powerKw <= 3.3) return 'Slow';
  if (powerKw <= 22) return 'Normal';
  if (powerKw <= 90) return 'Fast';
  return 'Ultra Fast';
}

/**
 * Assesses range and safe planning buffer for a given battery percentage
 */
export function calculateRangeAssessment(
  vehicle: EVVehicle | null,
  currentBatteryPercent: number,
  empiricalEfficiencyKmPerPercent?: number | null
): RangeSafetyAssessment {
  const currentPct = Math.max(1, Math.min(100, currentBatteryPercent));
  let estimatedRemainingKm = 0;
  let isFallbackRange = true;

  if (empiricalEfficiencyKmPerPercent && empiricalEfficiencyKmPerPercent > 0) {
    estimatedRemainingKm = Math.round(currentPct * empiricalEfficiencyKmPerPercent);
    isFallbackRange = false;
  } else {
    const factoryClaimed = vehicle?.claimedRangeKm || (vehicle?.category === 'two_wheeler' ? 140 : 350);
    estimatedRemainingKm = Math.round((currentPct / 100) * factoryClaimed);
    isFallbackRange = true;
  }

  // Safe planning buffer: 75% of remaining range (leaves 25% safety reserve)
  const safePlanningBufferKm = Math.round(estimatedRemainingKm * 0.75);

  return {
    estimatedRemainingKm,
    safePlanningBufferKm,
    currentBatteryPercent: currentPct,
    isFallbackRange,
  };
}

/**
 * Calculates rank score for all stations and sorts by utility for the selected vehicle
 * Personalization priority:
 * 1. Compatibility (hard penalty for incompatible)
 * 2. Range Safety (penalize unreachable)
 * 3. Distance
 * 4. Charging Speed
 * 5. Personal Favorites & Recently Used (+15 / +10 boost if compatible)
 */
export function rankStationsForVehicle(
  stations: NormalizedStation[],
  vehicle: EVVehicle | null,
  rangeAssessment: RangeSafetyAssessment,
  categoryFilter: 'best_match' | 'nearest' | 'fastest' | 'compatible' | 'favorites' | 'all' = 'best_match',
  favoriteStationIds: string[] = [],
  recentlyUsedStationIds: string[] = []
): RankedStation[] {
  const ranked: RankedStation[] = stations.map((st) => {
    const compat = checkChargerCompatibility(vehicle, st);
    
    // Find primary power
    const maxPower = st.connectors && st.connectors.length > 0
      ? Math.max(...st.connectors.map((c) => c.powerKw || 3.3))
      : 3.3;

    const speedCategory = categorizeChargingSpeed(maxPower);
    const distance = st.distanceKm || 0;

    const isWithinRange = distance <= rangeAssessment.estimatedRemainingKm;
    const isWithinSafeBuffer = distance <= rangeAssessment.safePlanningBufferKm;
    const isFavorite = favoriteStationIds.includes(st.id);
    const isRecentlyUsed = recentlyUsedStationIds.includes(st.id);

    // Estimate arrival SoC
    const efficiency = rangeAssessment.estimatedRemainingKm / Math.max(1, rangeAssessment.currentBatteryPercent);
    const batteryUsedToReach = distance / Math.max(0.1, efficiency);
    const arrivalBattery = Math.max(0, Math.round(rangeAssessment.currentBatteryPercent - batteryUsedToReach));

    // Calculate ranking score
    let score = 0;

    // 1. Compatibility weight
    if (compat.status === 'compatible') {
      score += 150;
      if (compat.confidence === 'CONFIRMED') score += 50;
    } else if (compat.status === 'unknown') {
      score += 40;
    } else {
      score -= 1000; // Incompatible stations heavily penalized
    }

    // 2. Distance weight (closer is better)
    score += Math.max(0, 100 - distance * 3);

    // 3. Power / Speed weight (if compatible)
    if (compat.status === 'compatible') {
      if (speedCategory === 'Ultra Fast') score += 45;
      else if (speedCategory === 'Fast') score += 35;
      else if (speedCategory === 'Normal') score += 20;
      else score += 10;
    }

    // 4. Range safety weight
    if (isWithinSafeBuffer) {
      score += 30;
    } else if (!isWithinRange) {
      score -= 200; // Outside current battery reach
    }

    // 5. Personal Preference Weight (only if compatible or unknown)
    if (compat.status !== 'incompatible') {
      if (isFavorite) score += 20;
      if (isRecentlyUsed) score += 10;
    }

    return {
      station: st,
      compatibility: compat,
      speedCategory,
      maxPowerKw: maxPower,
      rankingScore: score,
      isWithinRange,
      isWithinSafeBuffer,
      isFavorite,
      isRecentlyUsed,
      estimatedArrivalBatteryPercent: arrivalBattery,
      reason: compat.reason,
    };
  });

  // Filter based on user-selected tab
  let filtered = ranked;

  if (categoryFilter === 'favorites') {
    filtered = ranked.filter((r) => r.isFavorite);
    if (filtered.length === 0) {
      // If no favorites, return empty array so UI shows clean empty state
      return [];
    }
  } else if (categoryFilter === 'compatible') {
    filtered = ranked.filter((r) => r.compatibility.status === 'compatible');
  } else if (categoryFilter === 'best_match') {
    // Best match strictly excludes incompatible chargers and ranks by total score
    filtered = ranked.filter((r) => r.compatibility.status !== 'incompatible');
    filtered.sort((a, b) => b.rankingScore - a.rankingScore);
    return filtered;
  } else if (categoryFilter === 'nearest') {
    filtered = [...ranked].sort((a, b) => (a.station.distanceKm || 0) - (b.station.distanceKm || 0));
    return filtered;
  } else if (categoryFilter === 'fastest') {
    filtered = [...ranked].sort((a, b) => b.maxPowerKw - a.maxPowerKw);
    return filtered;
  }

  // Default sorting
  filtered.sort((a, b) => b.rankingScore - a.rankingScore);
  return filtered;
}

/**
 * Identifies the single best station for the active vehicle within safe range
 */
export function getBestStationMatch(
  rankedStations: RankedStation[]
): RankedStation | null {
  const confirmedSafe = rankedStations.find(
    (r) => r.compatibility.status === 'compatible' && r.isWithinRange
  );

  return confirmedSafe || rankedStations[0] || null;
}
