export type ConnectorType = 'CCS2' | 'Type 2' | 'CHAdeMO' | 'GB/T' | 'NACS' | 'Proprietary AC/DC';

export type VehicleCategory = 'car' | 'two_wheeler';

export interface TwoWheelerChargingSystem {
  homeCharging: {
    supported: boolean;
    socketType: string; // e.g. "5A / 15A Home Socket"
    typicalTimeHours: string;
    description: string;
  };
  fastCharging: {
    supported: boolean;
    networkName?: string; // e.g. "Ola Hypercharger", "Ather Grid", "Vida Fast Hub"
    maxPowerKw: number;
    speedPerMin?: string; // e.g. "1.5 km/min" or "0 to 80% in 45 mins"
    isProprietary: boolean;
    description: string;
  };
  compatibleNetworks: string[]; // e.g. ["Ather Grid", "Bharat AC001", "Open Type 2"]
  notes?: string;
}

export interface EVVehicle {
  id: string;
  category?: VehicleCategory;
  brand: string;
  model: string;
  variant: string;
  year: number;
  batteryCapacityKwh: number;
  connectorType: ConnectorType;
  maxAcKw: number;
  maxDcKw: number;
  claimedRangeKm: number;
  twoWheelerCharging?: TwoWheelerChargingSystem;
  nickname?: string;
  color?: string;
  isCustom?: boolean;
  photoUrl?: string;
  createdAt: string;
}

export interface PresetEVVariant {
  name: string;
  batteryCapacityKwh: number;
  connectorType: ConnectorType;
  maxAcKw: number;
  maxDcKw: number;
  claimedRangeKm: number;
  twoWheelerCharging?: TwoWheelerChargingSystem;
}

export interface PresetEVModel {
  brand: string;
  model: string;
  category: VehicleCategory;
  series?: string;
  variants: PresetEVVariant[];
}

export interface TwoWheelerManufacturerInfo {
  id: string;
  name: string;
  tagline: string;
  popularModels: string[];
  chargingNetworkName: string;
  isProprietaryFastCharging: boolean;
  accentColor: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  hasCompletedOnboarding: boolean;
  activeVehicleId?: string;
}

/**
 * Safely resolves the user's greeting / display name with strict priority:
 * 1. Saved profile name (if non-empty)
 * 2. Auth user metadata name
 * 3. Formatted email prefix (capitalized)
 * 4. Fallback ('there' or 'Driver')
 */
export function getUserDisplayName(user: UserProfile | null | undefined, fallback: string = 'there'): string {
  if (!user) return fallback;
  if (user.name && user.name.trim().length > 0) {
    const trimmed = user.name.trim();
    // If the name was saved as an email address (e.g. "vailan@gmail.com"), extract username and capitalize
    if (trimmed.includes('@')) {
      const part = trimmed.split('@')[0];
      return part.charAt(0).toUpperCase() + part.slice(1);
    }
    return trimmed;
  }
  if (user.email && user.email.includes('@')) {
    const part = user.email.split('@')[0];
    return part.charAt(0).toUpperCase() + part.slice(1);
  }
  return fallback;
}

export type CompatibilityStatus = 'COMPATIBLE' | 'PARTIAL' | 'INCOMPATIBLE';

export interface ChargerStationPreview {
  id: string;
  name: string;
  operator: string;
  distanceKm: number;
  address: string;
  connectorType: ConnectorType;
  powerKw: number;
  type: 'DC Fast' | 'AC Slow' | 'Ultra Fast' | 'Manufacturer Network';
  isManufacturerNetwork?: boolean;
  networkBrand?: string;
  pricePerKwh?: string;
  availability?: string;
  compatibilityStatus?: CompatibilityStatus;
  compatibilityReason?: string;
  estimatedChargeMinutes?: number;
  estimatedCost?: string;
}

export type PerformanceTrendType = 'improving' | 'stable' | 'decreasing' | 'insufficient_data';

export interface EVPerformanceRecord {
  id: string;
  userId: string;
  vehicleId: string;
  recordDate: string;
  startingBatteryPercent: number;
  endingBatteryPercent: number;
  distanceKm: number;
  batteryUsedPercent: number;
  distancePerPercent: number;
  estimatedFullRangeKm: number;
  chargingBeforePercent?: number;
  chargingAfterPercent?: number;
  isOutlier?: boolean;
  weather?: string;
  drivingConditions?: string;
  climateControlUsed?: boolean;
  drivingMode?: string;
  notes?: string;
  createdAt: string;
}

export interface EVHealthSummary {
  estimatedRangeKm: number | null;
  totalDistanceRecordedKm: number;
  totalRecordsCount: number;
  avgDistancePerPercent: number | null;
  recentBatteryUsedPercent: number | null;
  recentDistanceKm: number | null;
  trend: PerformanceTrendType;
  confidenceScore: 'High' | 'Moderate' | 'Building Estimate';
}

export interface WeeklyEVCheckInSummary {
  weekDistanceKm: number;
  tripsCount: number;
  avgBatteryUsagePercent: number;
  avgDistancePerPercent: number;
  estimatedRangeKm: number | null;
}

export interface WeeklyCheckInRecord {
  id: string;
  date: string;
  distanceTravelledKm: number;
  chargingSessionsCount: number;
  avgPerformanceRating: number; // 1-5
  unusualEvents?: string;
  notes?: string;
}

export type ConfidenceTier = 'Low' | 'Medium' | 'High';
export type DataSufficiencyTier = 'NO_DATA' | 'EARLY_ESTIMATE' | 'MODERATE_HISTORY' | 'ESTABLISHED_PROFILE';

export interface FavoriteCharger {
  id: string;
  userId: string;
  stationId: string;
  stationName: string;
  operator: string;
  address?: string;
  connectorType?: string;
  createdAt: string;
}

export interface PeriodAnalytics {
  timeframe: '7d' | '30d';
  distanceKm: number;
  tripsCount: number;
  avgEfficiencyKmPerPercent: number | null;
  avgEfficiencyWhPerKm: number | null;
  totalBatteryUsedPercent: number;
  bestTripEfficiencyKmPerPercent: number | null;
  lowestTripEfficiencyKmPerPercent: number | null;
  previousPeriodDistanceKm: number | null;
  previousPeriodAvgEfficiency: number | null;
  efficiencyChangePercent: number | null; // e.g. +5.2% or -3.1%
}

export interface ChargingBehaviorInsight {
  totalRecordedSessions: number;
  typicalStartBatteryPercent: number | null;
  typicalTargetBatteryPercent: number | null;
  preferredSpeedCategory: 'DC Fast' | 'AC Slow' | 'Mixed';
  observationNotes: string;
}

export type RecommendationCategory = 'CHARGE' | 'TRIP' | 'CHARGER' | 'PERFORMANCE' | 'VEHICLE';

export interface ContextualRecommendation {
  id: string;
  category: RecommendationCategory;
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface EVIntelligenceSummary {
  vehicleId: string;
  dataSufficiency: DataSufficiencyTier;
  confidenceScore: ConfidenceTier;
  confidenceReason: string;
  personalizedRangeKm: number;
  safePlanningBufferKm: number;
  stabilitySpread: {
    minKmPerPercent: number;
    maxKmPerPercent: number;
    avgKmPerPercent: number;
  } | null;
  isPersonalizedEstimate: boolean;
  sourceAttribution: string;
  dailyInsight: string;
  analytics7d: PeriodAnalytics;
  analytics30d: PeriodAnalytics;
  chargingBehavior: ChargingBehaviorInsight;
  recommendations: ContextualRecommendation[];
}

