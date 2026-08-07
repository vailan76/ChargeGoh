import { ConnectorType, PresetEVModel } from '../types';

export interface ConnectorInfo {
  type: ConnectorType;
  name: string;
  region: string;
  description: string;
  maxPowerDescription: string;
  isPopular: boolean;
}

export const CONNECTOR_DESCRIPTIONS: Record<ConnectorType, ConnectorInfo> = {
  CCS2: {
    type: 'CCS2',
    name: 'Combined Charging System 2',
    region: 'Europe, India, Australia & Global Standard',
    description: 'Combines Type 2 AC plug with 2 DC pins below. Dominant DC fast charging standard for non-Tesla EVs globally.',
    maxPowerDescription: 'Supports up to 350 kW DC fast charging and 22 kW AC.',
    isPopular: true,
  },
  'Type 2': {
    type: 'Type 2',
    name: 'Mennekes Type 2 AC',
    region: 'Europe, India, Asia Pacific',
    description: 'Standard 7-pin AC plug used for wallboxes, home chargers, and public AC slow/fast destination charging.',
    maxPowerDescription: 'Supports up to 22 kW 3-phase or 7.4 kW 1-phase AC charging.',
    isPopular: true,
  },
  NACS: {
    type: 'NACS',
    name: 'North American Charging Standard (Tesla)',
    region: 'North America & Expanding Globally',
    description: 'Tesla supercharger plug design now adopted by Ford, GM, Rivian, Hyundai, and major automakers.',
    maxPowerDescription: 'Supports up to 250+ kW DC fast charging and single/3-phase AC.',
    isPopular: true,
  },
  CHAdeMO: {
    type: 'CHAdeMO',
    name: 'CHAdeMO DC Fast Plug',
    region: 'Japan & Older Global Models',
    description: 'Round Japanese DC fast charging standard used by Nissan Leaf and Mitsubishi i-MiEV.',
    maxPowerDescription: 'Supports up to 50 kW - 100 kW DC fast charging.',
    isPopular: false,
  },
  'GB/T': {
    type: 'GB/T',
    name: 'Guobiao National Standard',
    region: 'China & Select Export Vehicles',
    description: 'National Chinese EV standard plug for both AC and DC high speed charging.',
    maxPowerDescription: 'Supports up to 250 kW DC fast charging.',
    isPopular: false,
  },
};

export const PRESET_EV_DATABASE: PresetEVModel[] = [
  {
    brand: 'Tata Motors',
    model: 'Nexon EV',
    variants: [
      {
        name: 'Nexon EV Max / Long Range (XZ+)',
        batteryCapacityKwh: 40.5,
        connectorType: 'CCS2',
        maxAcKw: 7.2,
        maxDcKw: 50,
        claimedRangeKm: 453,
      },
      {
        name: 'Nexon EV Medium Range (Prime)',
        batteryCapacityKwh: 30.0,
        connectorType: 'CCS2',
        maxAcKw: 3.3,
        maxDcKw: 30,
        claimedRangeKm: 312,
      },
      {
        name: 'Nexon EV Empowered+ 45',
        batteryCapacityKwh: 45.0,
        connectorType: 'CCS2',
        maxAcKw: 7.2,
        maxDcKw: 60,
        claimedRangeKm: 489,
      },
    ],
  },
  {
    brand: 'Tata Motors',
    model: 'Curvv EV',
    variants: [
      {
        name: 'Curvv.ev 55 kWh Long Range',
        batteryCapacityKwh: 55.0,
        connectorType: 'CCS2',
        maxAcKw: 7.2,
        maxDcKw: 70,
        claimedRangeKm: 585,
      },
      {
        name: 'Curvv.ev 45 kWh Medium Range',
        batteryCapacityKwh: 45.0,
        connectorType: 'CCS2',
        maxAcKw: 7.2,
        maxDcKw: 60,
        claimedRangeKm: 502,
      },
    ],
  },
  {
    brand: 'Tata Motors',
    model: 'Tiago EV',
    variants: [
      {
        name: 'Tiago EV Long Range (24 kWh)',
        batteryCapacityKwh: 24.0,
        connectorType: 'CCS2',
        maxAcKw: 7.2,
        maxDcKw: 25,
        claimedRangeKm: 315,
      },
      {
        name: 'Tiago EV Medium Range (19.2 kWh)',
        batteryCapacityKwh: 19.2,
        connectorType: 'CCS2',
        maxAcKw: 3.3,
        maxDcKw: 25,
        claimedRangeKm: 250,
      },
    ],
  },
  {
    brand: 'Tesla',
    model: 'Model 3',
    variants: [
      {
        name: 'Model 3 Long Range Dual Motor',
        batteryCapacityKwh: 75.0,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 250,
        claimedRangeKm: 629,
      },
      {
        name: 'Model 3 Rear-Wheel Drive',
        batteryCapacityKwh: 60.0,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 170,
        claimedRangeKm: 513,
      },
      {
        name: 'Model 3 Performance',
        batteryCapacityKwh: 75.0,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 250,
        claimedRangeKm: 528,
      },
    ],
  },
  {
    brand: 'Tesla',
    model: 'Model Y',
    variants: [
      {
        name: 'Model Y Long Range AWD',
        batteryCapacityKwh: 75.0,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 250,
        claimedRangeKm: 533,
      },
      {
        name: 'Model Y RWD',
        batteryCapacityKwh: 60.0,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 170,
        claimedRangeKm: 455,
      },
    ],
  },
  {
    brand: 'Hyundai',
    model: 'Ioniq 5',
    variants: [
      {
        name: 'Ioniq 5 RWD Long Range (72.6 kWh)',
        batteryCapacityKwh: 72.6,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 240,
        claimedRangeKm: 631,
      },
      {
        name: 'Ioniq 5 AWD Ultra (84 kWh)',
        batteryCapacityKwh: 84.0,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 260,
        claimedRangeKm: 570,
      },
    ],
  },
  {
    brand: 'MG Motors',
    model: 'ZS EV',
    variants: [
      {
        name: 'ZS EV Exclusive Pro (50.3 kWh)',
        batteryCapacityKwh: 50.3,
        connectorType: 'CCS2',
        maxAcKw: 7.4,
        maxDcKw: 50,
        claimedRangeKm: 461,
      },
    ],
  },
  {
    brand: 'MG Motors',
    model: 'Comet EV',
    variants: [
      {
        name: 'Comet EV Plush (17.3 kWh)',
        batteryCapacityKwh: 17.3,
        connectorType: 'Type 2',
        maxAcKw: 3.3,
        maxDcKw: 0,
        claimedRangeKm: 230,
      },
    ],
  },
  {
    brand: 'Kia',
    model: 'EV6',
    variants: [
      {
        name: 'EV6 GT-Line AWD (77.4 kWh)',
        batteryCapacityKwh: 77.4,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 240,
        claimedRangeKm: 708,
      },
    ],
  },
  {
    brand: 'BMW',
    model: 'i4',
    variants: [
      {
        name: 'i4 eDrive40 (83.9 kWh)',
        batteryCapacityKwh: 83.9,
        connectorType: 'CCS2',
        maxAcKw: 11.0,
        maxDcKw: 205,
        claimedRangeKm: 590,
      },
    ],
  },
  {
    brand: 'BYD',
    model: 'Atto 3',
    variants: [
      {
        name: 'Atto 3 Extended Range (60.48 kWh)',
        batteryCapacityKwh: 60.48,
        connectorType: 'CCS2',
        maxAcKw: 7.0,
        maxDcKw: 80,
        claimedRangeKm: 521,
      },
    ],
  },
  {
    brand: 'Mahindra',
    model: 'XUV400 EV',
    variants: [
      {
        name: 'XUV400 EL Pro (39.4 kWh)',
        batteryCapacityKwh: 39.4,
        connectorType: 'CCS2',
        maxAcKw: 7.2,
        maxDcKw: 50,
        claimedRangeKm: 456,
      },
    ],
  },
];
