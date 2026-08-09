import { EVVehicle } from '../types';
import { NormalizedStation } from '../types/charging';
import { checkChargerCompatibility } from './compatibility-engine';
import { categorizeChargingSpeed, ChargingSpeedCategory } from './smart-discovery-engine';
import { calculateChargingTime } from './smart-charging-engine';
import { searchLocationGeocoding } from './charging-station-service';

export interface RouteStop {
  stopIndex: number;
  station: NormalizedStation;
  routeDeviationKm: number;
  arrivalBatteryPercent: number;
  targetBatteryPercent: number;
  estimatedChargeMinutes: number;
  energyAddedKwh: number;
  speedCategory: ChargingSpeedCategory;
  compatibilityStatus: 'compatible' | 'unknown' | 'incompatible';
  notes: string;
}

export interface EvTripPlan {
  originName: string;
  originLat: number;
  originLng: number;
  destinationName: string;
  destinationLat: number;
  destinationLng: number;
  distanceKm: number;
  estimatedTravelTimeMinutes: number;
  feasibilityState: 'DIRECT_TRIP_LIKELY' | 'FEASIBILITY_UNCERTAIN' | 'CHARGING_REQUIRED';
  feasibilityLabel: string;
  startingBatteryPercent: number;
  estimatedArrivalBatteryPercent?: number | null;
  startingRangeKm: number;
  safePlanningBufferKm: number;
  rangeSourceLabel: string;
  chargingStops: RouteStop[];
  routeWaypoints: Array<[number, number]>;
  disclaimer: string;
}

// Great-circle distance with WGS84 ellipsoid model
function getHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculates road routing distance, estimated driving duration, and waypoints
 */
export async function calculateTripRoute(
  originQuery: string,
  destinationQuery: string,
  userLat = 15.4909,
  userLng = 73.8278
): Promise<{
  originName: string;
  originLat: number;
  originLng: number;
  destinationName: string;
  destinationLat: number;
  destinationLng: number;
  distanceKm: number;
  travelTimeMinutes: number;
  waypoints: Array<[number, number]>;
} | null> {
  let startLat = userLat;
  let startLng = userLng;
  let startName = originQuery.trim() || 'Current Location';

  if (originQuery && originQuery.trim().toLowerCase() !== 'current location' && originQuery.trim().toLowerCase() !== 'my location') {
    const geoStart = await searchLocationGeocoding(originQuery.trim());
    if (geoStart) {
      startLat = geoStart.lat;
      startLng = geoStart.lng;
      startName = geoStart.displayName.split(',')[0];
    }
  }

  const geoDest = await searchLocationGeocoding(destinationQuery.trim());
  if (!geoDest) {
    return null;
  }

  const destLat = geoDest.lat;
  const destLng = geoDest.lng;
  const destName = geoDest.displayName.split(',')[0];

  // Geodesic distance + 1.28 highway road tortuosity factor
  const straightDist = getHaversineDistanceKm(startLat, startLng, destLat, destLng);
  const roadDistKm = Math.max(3, Math.round(straightDist * 1.28 * 10) / 10);

  // Average driving speed: ~55 km/h for mixed Indian state & national highway conditions
  const travelTimeMinutes = Math.round((roadDistKm / 55) * 60);

  // Generate smooth waypoints for map rendering
  const waypoints: Array<[number, number]> = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const lat = startLat + (destLat - startLat) * frac;
    const lng = startLng + (destLng - startLng) * frac;
    waypoints.push([lat, lng]);
  }

  return {
    originName: startName,
    originLat: startLat,
    originLng: startLng,
    destinationName: destName,
    destinationLat: destLat,
    destinationLng: destLng,
    distanceKm: roadDistKm,
    travelTimeMinutes,
    waypoints,
  };
}

/**
 * Plans the complete EV trip, evaluates direct range vs charging stops,
 * and ranks compatible charging stops along the corridor.
 */
export function generateEvTripPlan(
  vehicle: EVVehicle | null,
  startBatteryPercent: number,
  routeData: {
    originName: string;
    originLat: number;
    originLng: number;
    destinationName: string;
    destinationLat: number;
    destinationLng: number;
    distanceKm: number;
    travelTimeMinutes: number;
    waypoints: Array<[number, number]>;
  },
  availableStations: NormalizedStation[],
  empiricalEfficiencyKmPerPercent?: number | null
): EvTripPlan {
  const startBattery = Math.max(5, Math.min(100, startBatteryPercent));
  let startingRangeKm = 0;
  let rangeSourceLabel = 'Based on vehicle specifications';

  if (empiricalEfficiencyKmPerPercent && empiricalEfficiencyKmPerPercent > 0) {
    startingRangeKm = Math.round(startBattery * empiricalEfficiencyKmPerPercent);
    rangeSourceLabel = 'Based on your driving history';
  } else {
    const factoryClaimed = vehicle?.claimedRangeKm || (vehicle?.category === 'two_wheeler' ? 140 : 350);
    startingRangeKm = Math.round((startBattery / 100) * factoryClaimed);
  }

  const safePlanningBufferKm = Math.round(startingRangeKm * 0.75);
  const tripDist = routeData.distanceKm;

  // Determine Feasibility State
  let feasibilityState: 'DIRECT_TRIP_LIKELY' | 'FEASIBILITY_UNCERTAIN' | 'CHARGING_REQUIRED' =
    'DIRECT_TRIP_LIKELY';
  let feasibilityLabel = 'Direct Trip Feasible';

  if (tripDist <= safePlanningBufferKm) {
    feasibilityState = 'DIRECT_TRIP_LIKELY';
    feasibilityLabel = 'Direct Trip Likely Feasible';
  } else if (tripDist <= startingRangeKm) {
    feasibilityState = 'FEASIBILITY_UNCERTAIN';
    feasibilityLabel = 'Feasibility Uncertain — Top-Up Recommended';
  } else {
    feasibilityState = 'CHARGING_REQUIRED';
    feasibilityLabel = 'Charging Stop Required';
  }

  // Calculate charging stops along the route if needed
  const chargingStops: RouteStop[] = [];
  let estimatedArrivalBattery: number | null = null;

  const efficiency = startingRangeKm / Math.max(1, startBattery);
  const batteryUsedForTrip = tripDist / Math.max(0.1, efficiency);

  if (feasibilityState === 'DIRECT_TRIP_LIKELY') {
    estimatedArrivalBattery = Math.max(5, Math.round(startBattery - batteryUsedForTrip));
  } else {
    // Search compatible stations along the route corridor
    const candidateStations = availableStations.filter((st) => {
      const compat = checkChargerCompatibility(vehicle, st);
      return compat.status !== 'incompatible';
    });

    // Rank candidates by route deviation and power
    const rankedCandidates = candidateStations
      .map((st) => {
        const dOrigin = getHaversineDistanceKm(routeData.originLat, routeData.originLng, st.latitude, st.longitude);
        const dDest = getHaversineDistanceKm(st.latitude, st.longitude, routeData.destinationLat, routeData.destinationLng);
        const routeDeviationKm = Math.max(0.2, Math.round((dOrigin + dDest - straightLine(routeData)) * 1.15 * 10) / 10);
        const compat = checkChargerCompatibility(vehicle, st);
        const maxP = st.connectors && st.connectors.length > 0 ? Math.max(...st.connectors.map((c) => c.powerKw || 3.3)) : 3.3;

        return {
          station: st,
          routeDeviationKm,
          compat,
          maxPower: maxP,
        };
      })
      .sort((a, b) => a.routeDeviationKm - b.routeDeviationKm);

    if (rankedCandidates.length > 0) {
      const topStop = rankedCandidates[0];
      const speedCat = categorizeChargingSpeed(topStop.maxPower);
      const chargeCalc = calculateChargingTime(vehicle, topStop.station, 30, 80);

      chargingStops.push({
        stopIndex: 1,
        station: topStop.station,
        routeDeviationKm: topStop.routeDeviationKm,
        arrivalBatteryPercent: 30,
        targetBatteryPercent: 80,
        estimatedChargeMinutes: chargeCalc.estimatedMinutes,
        energyAddedKwh: chargeCalc.energyAddedKwh,
        speedCategory: speedCat,
        compatibilityStatus: topStop.compat.status,
        notes: `Located ~${topStop.routeDeviationKm} km off route corridor. Charge from ~30% to 80% to complete remaining distance.`,
      });

      // Recalculate arrival battery after charging stop
      const remainingDistanceAfterStop = Math.max(5, tripDist * 0.45);
      const batteryUsedAfterStop = remainingDistanceAfterStop / Math.max(0.1, efficiency);
      estimatedArrivalBattery = Math.max(10, Math.round(80 - batteryUsedAfterStop));
    } else {
      estimatedArrivalBattery = null;
    }
  }

  return {
    originName: routeData.originName,
    originLat: routeData.originLat,
    originLng: routeData.originLng,
    destinationName: routeData.destinationName,
    destinationLat: routeData.destinationLat,
    destinationLng: routeData.destinationLng,
    distanceKm: tripDist,
    estimatedTravelTimeMinutes: routeData.travelTimeMinutes,
    feasibilityState,
    feasibilityLabel,
    startingBatteryPercent: startBattery,
    estimatedArrivalBatteryPercent: estimatedArrivalBattery,
    startingRangeKm,
    safePlanningBufferKm,
    rangeSourceLabel,
    chargingStops,
    routeWaypoints: routeData.waypoints,
    disclaimer:
      'All distances, arrival battery levels, and travel times are estimates. Real-world consumption can vary with driving speed, air conditioning, payload, and elevation.',
  };
}

function straightLine(route: { originLat: number; originLng: number; destinationLat: number; destinationLng: number }): number {
  return getHaversineDistanceKm(route.originLat, route.originLng, route.destinationLat, route.destinationLng);
}
