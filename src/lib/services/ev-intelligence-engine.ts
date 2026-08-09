/**
 * ChargeGoh EV Intelligence & Personalization Engine
 * Grounded mathematical analysis of real user EV driving records,
 * personalized range learning, confidence scoring, 7d/30d period analytics,
 * and deterministic contextual recommendations.
 */

import {
  EVVehicle,
  EVPerformanceRecord,
  ConfidenceTier,
  DataSufficiencyTier,
  PeriodAnalytics,
  ChargingBehaviorInsight,
  ContextualRecommendation,
  EVIntelligenceSummary,
  FavoriteCharger,
} from '../types';
import { isTwoWheeler } from './compatibility-engine';

/**
 * Filter driving records strictly for the active vehicle to guarantee zero multi-vehicle leakage
 */
export function getVehicleSpecificRecords(
  records: EVPerformanceRecord[],
  vehicleId?: string
): EVPerformanceRecord[] {
  if (!vehicleId) return [];
  return records.filter((r) => r.vehicleId === vehicleId && !r.isOutlier);
}

/**
 * Calculate personalized range, stability spread, and empirical confidence score
 */
export function calculatePersonalizedRangeIntelligence(
  vehicle: EVVehicle | null,
  records: EVPerformanceRecord[],
  currentBatteryPercent: number,
  isPersonalizedEnabled: boolean = true
): {
  personalizedRangeKm: number;
  safePlanningBufferKm: number;
  dataSufficiency: DataSufficiencyTier;
  confidenceScore: ConfidenceTier;
  confidenceReason: string;
  isPersonalizedEstimate: boolean;
  sourceAttribution: string;
  stabilitySpread: {
    minKmPerPercent: number;
    maxKmPerPercent: number;
    avgKmPerPercent: number;
  } | null;
} {
  const currentPct = Math.max(1, Math.min(100, currentBatteryPercent));
  const claimedRange = vehicle?.claimedRangeKm || 300;
  const fallbackKm = Math.round((currentPct / 100) * claimedRange);

  if (!vehicle || !isPersonalizedEnabled) {
    return {
      personalizedRangeKm: fallbackKm,
      safePlanningBufferKm: Math.round(fallbackKm * 0.75),
      dataSufficiency: 'NO_DATA',
      confidenceScore: 'Low',
      confidenceReason: 'Based on factory WLTP specification (Standard Baseline)',
      isPersonalizedEstimate: false,
      sourceAttribution: 'Factory Specification',
      stabilitySpread: null,
    };
  }

  const validRecords = getVehicleSpecificRecords(records, vehicle.id);

  if (validRecords.length === 0) {
    return {
      personalizedRangeKm: fallbackKm,
      safePlanningBufferKm: Math.round(fallbackKm * 0.75),
      dataSufficiency: 'NO_DATA',
      confidenceScore: 'Low',
      confidenceReason: 'Factory baseline — record your first drive in EV Health to calibrate real-world range.',
      isPersonalizedEstimate: false,
      sourceAttribution: 'Factory Specification',
      stabilitySpread: null,
    };
  }

  // Calculate recency-weighted efficiency
  const sorted = [...validRecords].sort(
    (a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()
  );

  const efficiencies = sorted.map((r) => r.distancePerPercent).filter((e) => e > 0 && e < 15);

  if (efficiencies.length === 0) {
    return {
      personalizedRangeKm: fallbackKm,
      safePlanningBufferKm: Math.round(fallbackKm * 0.75),
      dataSufficiency: 'NO_DATA',
      confidenceScore: 'Low',
      confidenceReason: 'Factory baseline — no valid efficiency data recorded yet.',
      isPersonalizedEstimate: false,
      sourceAttribution: 'Factory Specification',
      stabilitySpread: null,
    };
  }

  const minEff = Math.min(...efficiencies);
  const maxEff = Math.max(...efficiencies);

  // Recency weights: most recent 5 drives get 2x weight
  let weightedSum = 0;
  let weightTotal = 0;
  sorted.slice(0, 10).forEach((r, idx) => {
    const weight = idx < 5 ? 2.0 : 1.0;
    weightedSum += r.distancePerPercent * weight;
    weightTotal += weight;
  });

  const avgEff = weightTotal > 0 ? weightedSum / weightTotal : efficiencies[0];
  const personalizedRangeKm = Math.round(currentPct * avgEff);
  const safePlanningBufferKm = Math.round(personalizedRangeKm * 0.75);

  // Variance & Confidence Assessment
  const variance = maxEff - minEff;
  const count = efficiencies.length;

  let dataSufficiency: DataSufficiencyTier = 'EARLY_ESTIMATE';
  let confidenceScore: ConfidenceTier = 'Low';
  let confidenceReason = '';

  if (count <= 2) {
    dataSufficiency = 'EARLY_ESTIMATE';
    confidenceScore = 'Low';
    confidenceReason = `Early estimate based on ${count} recorded drive${count === 1 ? '' : 's'}.`;
  } else if (count <= 7) {
    dataSufficiency = 'MODERATE_HISTORY';
    confidenceScore = variance < 0.6 ? 'Medium' : 'Low';
    confidenceReason = `Based on ${count} recent drive logs with observed spread of ${minEff.toFixed(1)}–${maxEff.toFixed(1)} km/%.`;
  } else {
    dataSufficiency = 'ESTABLISHED_PROFILE';
    confidenceScore = variance < 0.8 ? 'High' : 'Medium';
    confidenceReason = `High-confidence profile calibrated across ${count} verified trips (${minEff.toFixed(1)}–${maxEff.toFixed(1)} km/%).`;
  }

  return {
    personalizedRangeKm,
    safePlanningBufferKm,
    dataSufficiency,
    confidenceScore,
    confidenceReason,
    isPersonalizedEstimate: true,
    sourceAttribution: `Learned Empirical (${avgEff.toFixed(2)} km/%)`,
    stabilitySpread: {
      minKmPerPercent: Math.round(minEff * 10) / 10,
      maxKmPerPercent: Math.round(maxEff * 10) / 10,
      avgKmPerPercent: Math.round(avgEff * 100) / 100,
    },
  };
}

/**
 * Aggregates 7-day and 30-day period telemetry metrics
 */
export function calculatePeriodAnalytics(
  records: EVPerformanceRecord[],
  vehicle: EVVehicle | null,
  timeframe: '7d' | '30d'
): PeriodAnalytics {
  const days = timeframe === '7d' ? 7 : 30;
  const now = new Date().getTime();
  const currentPeriodCutoff = now - days * 24 * 60 * 60 * 1000;
  const previousPeriodCutoff = now - days * 2 * 24 * 60 * 60 * 1000;

  const validRecords = vehicle ? getVehicleSpecificRecords(records, vehicle.id) : [];

  const currentPeriod = validRecords.filter((r) => {
    const d = new Date(r.recordDate).getTime();
    return d >= currentPeriodCutoff;
  });

  const previousPeriod = validRecords.filter((r) => {
    const d = new Date(r.recordDate).getTime();
    return d >= previousPeriodCutoff && d < currentPeriodCutoff;
  });

  const distanceKm = Math.round(currentPeriod.reduce((sum, r) => sum + r.distanceKm, 0));
  const totalBatteryUsedPercent = Math.round(
    currentPeriod.reduce((sum, r) => sum + r.batteryUsedPercent, 0)
  );
  const tripsCount = currentPeriod.length;

  let avgEfficiencyKmPerPercent: number | null = null;
  let avgEfficiencyWhPerKm: number | null = null;
  let bestTripEfficiencyKmPerPercent: number | null = null;
  let lowestTripEfficiencyKmPerPercent: number | null = null;

  if (tripsCount > 0 && totalBatteryUsedPercent > 0) {
    avgEfficiencyKmPerPercent = Math.round((distanceKm / totalBatteryUsedPercent) * 100) / 100;
    if (vehicle && vehicle.batteryCapacityKwh) {
      const totalKwhUsed = (totalBatteryUsedPercent / 100) * vehicle.batteryCapacityKwh;
      avgEfficiencyWhPerKm = Math.round((totalKwhUsed * 1000) / (distanceKm || 1));
    }
    const effs = currentPeriod.map((r) => r.distancePerPercent);
    bestTripEfficiencyKmPerPercent = Math.round(Math.max(...effs) * 10) / 10;
    lowestTripEfficiencyKmPerPercent = Math.round(Math.min(...effs) * 10) / 10;
  }

  // Previous Period Comparison
  let previousPeriodDistanceKm: number | null = null;
  let previousPeriodAvgEfficiency: number | null = null;
  let efficiencyChangePercent: number | null = null;

  if (previousPeriod.length > 0) {
    previousPeriodDistanceKm = Math.round(previousPeriod.reduce((sum, r) => sum + r.distanceKm, 0));
    const prevBattery = previousPeriod.reduce((sum, r) => sum + r.batteryUsedPercent, 0);
    if (prevBattery > 0) {
      previousPeriodAvgEfficiency = Math.round((previousPeriodDistanceKm / prevBattery) * 100) / 100;
      if (avgEfficiencyKmPerPercent && previousPeriodAvgEfficiency > 0) {
        efficiencyChangePercent = Math.round(
          ((avgEfficiencyKmPerPercent - previousPeriodAvgEfficiency) / previousPeriodAvgEfficiency) * 100
        );
      }
    }
  }

  return {
    timeframe,
    distanceKm,
    tripsCount,
    avgEfficiencyKmPerPercent,
    avgEfficiencyWhPerKm,
    totalBatteryUsedPercent,
    bestTripEfficiencyKmPerPercent,
    lowestTripEfficiencyKmPerPercent,
    previousPeriodDistanceKm,
    previousPeriodAvgEfficiency,
    efficiencyChangePercent,
  };
}

/**
 * Analyzes recorded charging sessions / plans for charging behavior patterns
 */
export function analyzeChargingBehavior(
  records: EVPerformanceRecord[],
  vehicle: EVVehicle | null
): ChargingBehaviorInsight {
  const chargingRecords = records.filter(
    (r) => r.chargingBeforePercent !== undefined || r.startingBatteryPercent > r.endingBatteryPercent
  );

  const startPcts = records.map((r) => r.startingBatteryPercent).filter((p) => p !== undefined);
  const endPcts = records.map((r) => r.endingBatteryPercent).filter((p) => p !== undefined);

  const avgStart =
    startPcts.length > 0 ? Math.round(startPcts.reduce((a, b) => a + b, 0) / startPcts.length) : null;
  const avgEnd =
    endPcts.length > 0 ? Math.round(endPcts.reduce((a, b) => a + b, 0) / endPcts.length) : null;

  let observationNotes = 'Record additional charging check-ins to build a charging behavior profile.';
  if (records.length >= 3) {
    if (avgEnd !== null && avgEnd < 30) {
      observationNotes = 'Most recorded drives finish below 30% battery. You frequently utilize deep battery cycles.';
    } else if (avgStart !== null && avgStart > 85) {
      observationNotes = 'You consistently depart with high battery SoC (>85%), maximizing daily available range.';
    } else {
      observationNotes = 'Your charging sessions reflect balanced routine commuting behavior.';
    }
  }

  return {
    totalRecordedSessions: records.length,
    typicalStartBatteryPercent: avgStart,
    typicalTargetBatteryPercent: avgEnd,
    preferredSpeedCategory: isTwoWheeler(vehicle) ? 'AC Slow' : 'DC Fast',
    observationNotes,
  };
}

/**
 * Generate contextual, deterministic recommendations based strictly on real state
 */
export function generateContextualRecommendations(
  vehicle: EVVehicle | null,
  currentBatteryPercent: number,
  rangeKm: number,
  safeBufferKm: number,
  periodAnalytics: PeriodAnalytics,
  favorites: FavoriteCharger[]
): ContextualRecommendation[] {
  const recommendations: ContextualRecommendation[] = [];

  if (!vehicle) {
    return [
      {
        id: 'rec_no_veh',
        category: 'VEHICLE',
        title: 'Add Your EV Profile',
        message: 'Add your electric vehicle to unlock custom connector compatibility and tailored range estimates.',
        actionLabel: 'Add Vehicle',
        actionHref: '/onboarding',
        priority: 'high',
      },
    ];
  }

  // 1. Low Battery Warning
  if (currentBatteryPercent <= 20) {
    recommendations.push({
      id: 'rec_low_soc',
      category: 'CHARGE',
      title: 'Low Battery Level',
      message: `Your current battery is at ${currentBatteryPercent}%. Find a nearby compatible ${vehicle.connectorType} charger before your next trip.`,
      actionLabel: 'Find Chargers',
      actionHref: '/dashboard/chargers',
      priority: 'high',
    });
  }

  // 2. Efficiency Improvement
  if (
    periodAnalytics.efficiencyChangePercent !== null &&
    periodAnalytics.efficiencyChangePercent > 3
  ) {
    recommendations.push({
      id: 'rec_eff_boost',
      category: 'PERFORMANCE',
      title: 'Efficiency Improved',
      message: `Your real-world efficiency is up +${periodAnalytics.efficiencyChangePercent}% over the previous period. Great smooth driving!`,
      actionLabel: 'View Health',
      actionHref: '/dashboard/health',
      priority: 'medium',
    });
  }

  // 3. Favorite Station Reminder
  if (favorites.length > 0 && currentBatteryPercent < 40) {
    recommendations.push({
      id: 'rec_favorite_station',
      category: 'CHARGER',
      title: 'Favorite Station Available',
      message: `You have ${favorites.length} saved favorite station${favorites.length === 1 ? '' : 's'}. Check availability for your upcoming charge.`,
      actionLabel: 'Open Chargers',
      actionHref: '/dashboard/chargers',
      priority: 'medium',
    });
  }

  // 4. Trip Planning Prompt
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'rec_plan_trip',
      category: 'TRIP',
      title: 'Ready for Highway Planning',
      message: `Your ${vehicle.brand} ${vehicle.model} has ~${rangeKm} km estimated range (~${safeBufferKm} km safe corridor buffer).`,
      actionLabel: 'Plan Trip',
      actionHref: '/trip-planner',
      priority: 'low',
    });
  }

  return recommendations;
}

/**
 * Generate a grounded 1-sentence daily insight
 */
export function generateDailyInsight(
  summary: {
    dataSufficiency: DataSufficiencyTier;
    stabilitySpread: { avgKmPerPercent: number } | null;
    analytics7d: PeriodAnalytics;
  },
  vehicle: EVVehicle | null
): string {
  if (!vehicle) {
    return 'Select or register an active EV profile to generate personalized intelligence.';
  }

  if (summary.analytics7d.tripsCount > 0) {
    const d = summary.analytics7d.distanceKm;
    const t = summary.analytics7d.tripsCount;
    const eff = summary.analytics7d.avgEfficiencyKmPerPercent;
    if (eff) {
      return `This week you logged ${d} km across ${t} trip${t === 1 ? '' : 's'}, averaging ${eff.toFixed(1)} km/% efficiency.`;
    }
    return `You have recorded ${d} km across ${t} drive${t === 1 ? '' : 's'} this week.`;
  }

  if (summary.stabilitySpread) {
    return `Your learned efficiency is averaging ~${summary.stabilitySpread.avgKmPerPercent.toFixed(2)} km/%, calibrated for ${vehicle.brand} ${vehicle.model}.`;
  }

  return `Factory baseline active (~${vehicle.claimedRangeKm} km claimed). Record your drives in EV Health to train personalized range.`;
}

/**
 * Comprehensive EV Intelligence Builder
 */
export function buildEVIntelligenceSummary(
  vehicle: EVVehicle | null,
  records: EVPerformanceRecord[],
  currentBatteryPercent: number,
  favorites: FavoriteCharger[] = [],
  isPersonalizedEnabled: boolean = true
): EVIntelligenceSummary {
  const rangeIntel = calculatePersonalizedRangeIntelligence(
    vehicle,
    records,
    currentBatteryPercent,
    isPersonalizedEnabled
  );

  const analytics7d = calculatePeriodAnalytics(records, vehicle, '7d');
  const analytics30d = calculatePeriodAnalytics(records, vehicle, '30d');
  const chargingBehavior = analyzeChargingBehavior(records, vehicle);

  const recommendations = generateContextualRecommendations(
    vehicle,
    currentBatteryPercent,
    rangeIntel.personalizedRangeKm,
    rangeIntel.safePlanningBufferKm,
    analytics7d,
    favorites
  );

  const dailyInsight = generateDailyInsight(
    {
      dataSufficiency: rangeIntel.dataSufficiency,
      stabilitySpread: rangeIntel.stabilitySpread,
      analytics7d,
    },
    vehicle
  );

  return {
    vehicleId: vehicle?.id || 'none',
    dataSufficiency: rangeIntel.dataSufficiency,
    confidenceScore: rangeIntel.confidenceScore,
    confidenceReason: rangeIntel.confidenceReason,
    personalizedRangeKm: rangeIntel.personalizedRangeKm,
    safePlanningBufferKm: rangeIntel.safePlanningBufferKm,
    stabilitySpread: rangeIntel.stabilitySpread,
    isPersonalizedEstimate: rangeIntel.isPersonalizedEstimate,
    sourceAttribution: rangeIntel.sourceAttribution,
    dailyInsight,
    analytics7d,
    analytics30d,
    chargingBehavior,
    recommendations,
  };
}
