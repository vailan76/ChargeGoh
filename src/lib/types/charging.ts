import { ConnectorType, VehicleCategory } from '../types';

export type StationStatus = 'Operational' | 'Temporarily Unavailable' | 'Planned' | 'Unknown';

export interface StationConnector {
  id: string;
  type: ConnectorType;
  rawTypeName: string;
  powerKw: number;
  currentType: 'AC' | 'DC';
  status: string;
  quantity: number;
}

export interface NormalizedStation {
  id: string;
  name: string;
  operator: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state?: string;
  country: string;
  postcode?: string;
  distanceKm: number;
  connectors: StationConnector[];
  status: StationStatus;
  isAvailable: boolean;
  accessType: string;
  costDescription: string;
  usageHours: string;
  operatorWebsite?: string;
  dataQualityScore?: number;
  rawSource?: string;
}

export type CompatibilityStatusType = 'compatible' | 'incompatible' | 'unknown';
export type CompatibilityConfidence = 'CONFIRMED' | 'LIKELY' | 'UNKNOWN' | 'INCOMPATIBLE';

export interface CompatibilityResult {
  status: CompatibilityStatusType;
  confidence: CompatibilityConfidence;
  reason: string;
  matchedConnector?: ConnectorType;
  maxSupportedPowerKw?: number;
  isOptimalSpeed: boolean;
  chargingNetworkName?: string;
  notes?: string;
}

export interface ChargerFilterState {
  compatibility: 'all' | 'compatible_only' | 'uncertain_only' | 'incompatible_only' | 'compatible_and_unknown';
  showOnlyCompatible: boolean;
  speed: 'all' | 'ultra_fast' | 'dc_fast' | 'ac_slow';
  maxDistanceKm: number;
  connectorType?: ConnectorType | 'all';
  operator?: string;
  sortBy: 'recommended' | 'distance' | 'power';
}
