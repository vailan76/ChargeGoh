import { VehicleCategory, ConnectorType } from '../types';

export type SpecificationConfidence = 'CONFIRMED' | 'LIKELY' | 'UNKNOWN';

export interface NormalizedVehicleSpec {
  id: string;
  manufacturer: string;
  model: string;
  variant?: string;
  modelYear?: number;
  vehicleType: VehicleCategory;
  batteryCapacityKwh?: number;
  claimedRangeKm?: number;
  acChargingSupported?: boolean;
  dcChargingSupported?: boolean;
  connectorType: ConnectorType | 'UNKNOWN';
  maximumAcPowerKw?: number;
  maximumDcPowerKw?: number;
  chargingTime?: string;
  voltage?: string;
  current?: string;
  source: string;
  sourceUrl?: string;
  dataConfidence: SpecificationConfidence;
  lastVerifiedAt: string;
  twoWheelerCharging?: any;
  notes?: string;
}

export interface VehicleSearchResult {
  id: string;
  manufacturer: string;
  model: string;
  variant?: string;
  modelYear?: number;
  vehicleType: VehicleCategory;
  batteryCapacityKwh?: number;
  claimedRangeKm?: number;
  connectorType: ConnectorType | 'UNKNOWN';
  source: string;
  dataConfidence: SpecificationConfidence;
}
