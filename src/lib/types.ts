export type ConnectorType = 'CCS2' | 'Type 2' | 'CHAdeMO' | 'GB/T' | 'NACS';

export interface EVVehicle {
  id: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  batteryCapacityKwh: number;
  connectorType: ConnectorType;
  maxAcKw: number;
  maxDcKw: number;
  claimedRangeKm: number;
  nickname?: string;
  color?: string;
  isCustom?: boolean;
  photoUrl?: string;
  createdAt: string;
}

export interface PresetEVModel {
  brand: string;
  model: string;
  variants: Array<{
    name: string;
    batteryCapacityKwh: number;
    connectorType: ConnectorType;
    maxAcKw: number;
    maxDcKw: number;
    claimedRangeKm: number;
  }>;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  hasCompletedOnboarding: boolean;
  activeVehicleId?: string;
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
  type: 'DC Fast' | 'AC Slow' | 'Ultra Fast';
  pricePerKwh?: string;
  availability?: string;
  compatibilityStatus?: CompatibilityStatus;
  compatibilityReason?: string;
  estimatedChargeMinutes?: number;
  estimatedCost?: string;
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
