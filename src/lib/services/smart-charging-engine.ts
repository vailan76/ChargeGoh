import { EVVehicle, EVHealthSummary } from '../types';
import { NormalizedStation } from '../types/charging';

export interface SmartChargingPlanInput {
  currentBatteryPercent: number;
  targetBatteryPercent: number;
  destinationName?: string;
  destinationDistanceKm?: number;
  departureTime?: string;
  desiredArrivalBatteryPercent?: number;
  dailyCommuteKm?: number;
}

export interface ChargingTimeEstimate {
  estimatedMinutes: number;
  energyAddedKwh: number;
  effectivePowerKw: number;
  isAccurateEstimate: boolean;
  powerSourceType: 'DC Fast' | 'AC Slow' | 'Domestic Socket';
  disclaimer: string;
}

export interface TripFeasibilityResult {
  status: 'DIRECT_JOURNEY' | 'CHARGING_RECOMMENDED' | 'RANGE_UNCERTAIN';
  title: string;
  explanation: string;
  isDirectJourney: boolean;
  projectedArrivalBatteryPercent?: number;
  safetyBufferReserveKm: number;
}

export interface DailyCommuteEstimate {
  dailyKm: number;
  estimatedDaysCovered: number;
  explanation: string;
}

/**
 * Estimates charging duration based on battery capacity, current SoC, target SoC,
 * and the lower ceiling between vehicle inlet and station output.
 */
export function calculateChargingTime(
  vehicle: EVVehicle | null,
  station: NormalizedStation | null,
  startPct: number,
  targetPct: number
): ChargingTimeEstimate {
  const start = Math.max(1, Math.min(99, startPct));
  const target = Math.max(start + 1, Math.min(100, targetPct));
  const pctToGain = target - start;

  const capacityKwh = vehicle?.batteryCapacityKwh || (vehicle?.category === 'two_wheeler' ? 3.5 : 40.0);
  const energyNeededKwh = (pctToGain / 100) * capacityKwh;

  if (!vehicle || !capacityKwh || capacityKwh <= 0) {
    return {
      estimatedMinutes: 0,
      energyAddedKwh: 0,
      effectivePowerKw: 0,
      isAccurateEstimate: false,
      powerSourceType: 'AC Slow',
      disclaimer: 'Charging time cannot be accurately estimated for this vehicle.',
    };
  }

  // Determine highest matching power
  let stationMaxPower = 3.3;
  if (station && station.connectors && station.connectors.length > 0) {
    stationMaxPower = Math.max(...station.connectors.map((c) => c.powerKw || 3.3));
  }

  const vehicleMaxDc = vehicle.maxDcKw || 0;
  const vehicleMaxAc = vehicle.maxAcKw || 3.3;

  let effectivePowerKw = 3.3;
  let powerSourceType: 'DC Fast' | 'AC Slow' | 'Domestic Socket' = 'Domestic Socket';

  if (stationMaxPower > 22 && vehicleMaxDc > 0) {
    // DC Fast Charging
    effectivePowerKw = Math.min(stationMaxPower, vehicleMaxDc);
    powerSourceType = 'DC Fast';
  } else if (stationMaxPower > 3.3) {
    // Type 2 / AC Hub
    effectivePowerKw = Math.min(stationMaxPower, vehicleMaxAc);
    powerSourceType = 'AC Slow';
  } else {
    // 15A Domestic
    effectivePowerKw = Math.min(3.3, vehicleMaxAc);
    powerSourceType = 'Domestic Socket';
  }

  // Taper curve physics: charging slows down significantly above 80% to protect cells
  let durationHours = 0;
  const below80Pct = Math.max(0, Math.min(target, 80) - Math.min(start, 80));
  const above80Pct = Math.max(0, target - Math.max(start, 80));

  if (below80Pct > 0) {
    const energyBelow80 = (below80Pct / 100) * capacityKwh;
    durationHours += energyBelow80 / (effectivePowerKw * 0.90); // 90% conversion efficiency
  }

  if (above80Pct > 0) {
    const energyAbove80 = (above80Pct / 100) * capacityKwh;
    const taperPower = Math.max(2.5, effectivePowerKw * 0.40); // BMS limits current above 80%
    durationHours += energyAbove80 / (taperPower * 0.88);
  }

  const estimatedMinutes = Math.max(5, Math.round(durationHours * 60));

  return {
    estimatedMinutes,
    energyAddedKwh: Number(energyNeededKwh.toFixed(1)),
    effectivePowerKw,
    isAccurateEstimate: true,
    powerSourceType,
    disclaimer:
      'Charging times are approximate and can vary due to battery temperature, charging curve taper, and thermal management.',
  };
}

/**
 * Assesses trip feasibility based on destination distance, current battery, and safe buffer
 */
export function assessTripFeasibility(
  vehicle: EVVehicle | null,
  currentBatteryPercent: number,
  destinationDistanceKm: number,
  estimatedRemainingKm: number,
  safeBufferKm: number
): TripFeasibilityResult {
  if (!destinationDistanceKm || destinationDistanceKm <= 0) {
    return {
      status: 'RANGE_UNCERTAIN',
      title: 'No Destination Specified',
      explanation: 'Enter a destination to calculate route range feasibility.',
      isDirectJourney: true,
      safetyBufferReserveKm: safeBufferKm,
    };
  }

  if (estimatedRemainingKm <= 0) {
    return {
      status: 'RANGE_UNCERTAIN',
      title: 'Range Feasibility Uncertain',
      explanation:
        'Your available range and route data are not sufficient to confidently determine this.',
      isDirectJourney: false,
      safetyBufferReserveKm: 0,
    };
  }

  const efficiency = estimatedRemainingKm / Math.max(1, currentBatteryPercent);
  const batteryNeededForTrip = destinationDistanceKm / Math.max(0.1, efficiency);
  const projectedArrivalSoC = Math.max(0, Math.round(currentBatteryPercent - batteryNeededForTrip));

  if (destinationDistanceKm <= safeBufferKm) {
    return {
      status: 'DIRECT_JOURNEY',
      title: 'Direct Journey Feasible',
      explanation:
        'Your estimated range appears sufficient for this journey with a comfortable safety reserve.',
      isDirectJourney: true,
      projectedArrivalBatteryPercent: projectedArrivalSoC,
      safetyBufferReserveKm: safeBufferKm - destinationDistanceKm,
    };
  } else if (destinationDistanceKm <= estimatedRemainingKm) {
    return {
      status: 'CHARGING_RECOMMENDED',
      title: 'Charging Recommended Before / En Route',
      explanation:
        'This distance approaches your remaining battery limit. Consider a top-up charge to maintain safety margin.',
      isDirectJourney: false,
      projectedArrivalBatteryPercent: projectedArrivalSoC,
      safetyBufferReserveKm: 0,
    };
  } else {
    return {
      status: 'CHARGING_RECOMMENDED',
      title: 'Charging Required For This Journey',
      explanation:
        'Destination is beyond your current estimated battery reach. A charging stop is recommended.',
      isDirectJourney: false,
      projectedArrivalBatteryPercent: 0,
      safetyBufferReserveKm: 0,
    };
  }
}

/**
 * Calculates daily commute coverage
 */
export function calculateCommuteEstimate(
  estimatedRemainingKm: number,
  dailyCommuteKm?: number
): DailyCommuteEstimate | null {
  if (!dailyCommuteKm || dailyCommuteKm <= 0) return null;

  const days = Math.floor(estimatedRemainingKm / dailyCommuteKm);

  return {
    dailyKm: dailyCommuteKm,
    estimatedDaysCovered: Math.max(0, days),
    explanation:
      days >= 1
        ? `Your current estimated range may cover approximately ${days} day${days === 1 ? '' : 's'} of this commute.`
        : 'Your current battery is lower than your daily commute requirement. Consider charging tonight.',
  };
}

/**
 * Generates personalized smart insights grounded strictly in user's actual EV records
 */
export function generateSmartInsights(
  vehicle: EVVehicle | null,
  healthSummary: EVHealthSummary,
  currentBatteryPercent: number
): string[] {
  const insights: string[] = [];

  if (healthSummary.totalRecordsCount >= 2 && healthSummary.estimatedRangeKm) {
    insights.push(
      `Your recent driving history suggests approximately ${healthSummary.estimatedRangeKm} km of real-world range on a full charge.`
    );
  } else if (vehicle?.claimedRangeKm) {
    insights.push(
      `Based on vehicle specifications, this ${vehicle.brand} ${vehicle.model} has a manufacturer claimed range of ${vehicle.claimedRangeKm} km.`
    );
  }

  if (currentBatteryPercent >= 75) {
    insights.push('Your current battery appears sufficient for local city commutes and daily driving.');
  } else if (currentBatteryPercent < 30) {
    insights.push('Battery is below 30%. Consider charging before embarking on a longer highway trip.');
  }

  if (vehicle?.category === 'two_wheeler') {
    insights.push(
      'Electric 2-wheelers can recharge conveniently overnight using standard 5A/15A sockets or fast manufacturer hubs.'
    );
  }

  return insights;
}
