import { NormalizedStation, StationConnector, StationStatus } from '../types/charging';
import { ConnectorType } from '../types';
import { normalizeOcmPoi } from './charging-station-service';
import { fetchOverpassChargingStations } from './overpass-service';

export interface AggregationMetrics {
  ocmCount: number;
  osmCount: number;
  duplicatesRemoved: number;
  finalCount: number;
  providers: {
    ocm: boolean;
    osm: boolean;
  };
}

export interface AggregatedChargersResult {
  stations: NormalizedStation[];
  metrics: AggregationMetrics;
  warning?: string;
}

function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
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
  return Math.round(R * c * 1000) / 1000; // in km with 1m precision
}

/**
 * Normalizes text for brand and name comparison
 */
function cleanTokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2 && !['station', 'charging', 'point', 'charger', 'ev', 'the', 'near', 'road'].includes(t))
  );
}

/**
 * Calculates token overlap ratio between two strings
 */
function calculateTokenOverlap(a: string, b: string): number {
  const setA = cleanTokens(a);
  const setB = cleanTokens(b);
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection++;
  });

  return intersection / Math.min(setA.size, setB.size);
}

/**
 * Determines if two stations represent the exact same physical location
 */
export function isDuplicateStation(a: NormalizedStation, b: NormalizedStation): boolean {
  const distKm = calculateHaversineDistance(a.latitude, a.longitude, b.latitude, b.longitude);

  // 1. Extreme Proximity (< 35 meters) -> Definite duplicate
  if (distKm < 0.035) {
    return true;
  }

  // 2. Close Proximity (< 150 meters) with Name or Operator Token Overlap
  if (distKm < 0.15) {
    const nameOverlap = calculateTokenOverlap(a.name, b.name);
    const operatorOverlap = calculateTokenOverlap(a.operator, b.operator);
    const crossOverlap1 = calculateTokenOverlap(a.name, b.operator);
    const crossOverlap2 = calculateTokenOverlap(a.operator, b.name);

    if (nameOverlap >= 0.3 || operatorOverlap >= 0.4 || crossOverlap1 >= 0.4 || crossOverlap2 >= 0.4) {
      return true;
    }
  }

  return false;
}

/**
 * Merges two matching station records into a unified high-fidelity station
 */
export function mergeStationData(
  primary: NormalizedStation,
  secondary: NormalizedStation
): NormalizedStation {
  // 1. Unified Connectors Merge
  const mergedConnectors: StationConnector[] = [...primary.connectors];

  secondary.connectors.forEach((secConn) => {
    const existingIndex = mergedConnectors.findIndex((c) => c.type === secConn.type);
    if (existingIndex >= 0) {
      const existing = mergedConnectors[existingIndex];
      // Keep highest power and combine quantities
      mergedConnectors[existingIndex] = {
        ...existing,
        powerKw: Math.max(existing.powerKw || 0, secConn.powerKw || 0),
        quantity: Math.max(existing.quantity || 1, secConn.quantity || 1),
        currentType: existing.currentType || secConn.currentType,
      };
    } else {
      mergedConnectors.push({
        ...secConn,
        id: `merged_${secConn.id}`,
      });
    }
  });

  // 2. Determine best name & operator
  const isPrimaryGeneric =
    primary.name.toLowerCase() === 'ev charging station' ||
    primary.name.toLowerCase() === 'charging station';
  const isSecondaryGeneric =
    secondary.name.toLowerCase() === 'ev charging station' ||
    secondary.name.toLowerCase() === 'charging station';

  const bestName = isPrimaryGeneric && !isSecondaryGeneric ? secondary.name : primary.name;

  const isPrimaryOpGeneric =
    primary.operator.toLowerCase().includes('independent') ||
    primary.operator.toLowerCase().includes('openstreetmap');
  const isSecondaryOpGeneric =
    secondary.operator.toLowerCase().includes('independent') ||
    secondary.operator.toLowerCase().includes('openstreetmap');

  const bestOperator = isPrimaryOpGeneric && !isSecondaryOpGeneric ? secondary.operator : primary.operator;

  // 3. Address & Metadata
  const bestAddress =
    primary.address && primary.address !== 'Public EV Location' && primary.address !== 'Public Location'
      ? primary.address
      : secondary.address || primary.address;

  const bestWebsite = primary.operatorWebsite || secondary.operatorWebsite;
  const bestHours = primary.usageHours !== 'Open 24 Hours / Daily' ? primary.usageHours : secondary.usageHours;

  return {
    ...primary,
    name: bestName,
    operator: bestOperator,
    address: bestAddress,
    connectors: mergedConnectors,
    operatorWebsite: bestWebsite,
    usageHours: bestHours,
    dataQualityScore: Math.max(primary.dataQualityScore || 7, secondary.dataQualityScore || 7) + 1,
    rawSource: 'OCM+OSM',
  };
}

/**
 * Deduplicates and merges arrays of OCM and OSM stations
 */
export function mergeAndDeduplicateStations(
  ocmStations: NormalizedStation[],
  osmStations: NormalizedStation[],
  originLat: number,
  originLng: number
): { stations: NormalizedStation[]; duplicatesCount: number } {
  const mergedList: NormalizedStation[] = [];
  let duplicatesCount = 0;

  // Tag initial sources
  const taggedOcm = ocmStations.map((st) => ({ ...st, rawSource: 'OCM' }));
  const taggedOsm = osmStations.map((st) => ({ ...st, rawSource: 'OSM' }));

  // Add all OCM stations first
  for (const ocm of taggedOcm) {
    mergedList.push(ocm);
  }

  // Deduplicate OSM stations against existing list
  for (const osm of taggedOsm) {
    const existingIndex = mergedList.findIndex((st) => isDuplicateStation(st, osm));
    if (existingIndex >= 0) {
      // Merge OSM data into the existing OCM station
      mergedList[existingIndex] = mergeStationData(mergedList[existingIndex], osm);
      duplicatesCount++;
    } else {
      // Unique OSM station
      mergedList.push(osm);
    }
  }

  // Re-calculate exact distances from origin & sort
  mergedList.forEach((st) => {
    st.distanceKm = Math.round(calculateHaversineDistance(originLat, originLng, st.latitude, st.longitude) * 10) / 10;
  });

  mergedList.sort((a, b) => a.distanceKm - b.distanceKm);

  return {
    stations: mergedList,
    duplicatesCount,
  };
}

/**
 * Fetch and aggregate OCM + Overpass server-side
 */
export async function aggregateChargingStations(
  lat: number,
  lng: number,
  radiusKm: number = 25,
  maxResults: number = 40
): Promise<AggregatedChargersResult> {
  const apiKey = process.env.OPEN_CHARGE_MAP_API_KEY || '';

  // 1. Fetch from Open Charge Map
  const fetchOcmPromise = async (): Promise<NormalizedStation[]> => {
    if (!apiKey) return [];

    const ocmUrl = new URL('https://api.openchargemap.io/v3/poi/');
    ocmUrl.searchParams.set('output', 'json');
    ocmUrl.searchParams.set('latitude', String(lat));
    ocmUrl.searchParams.set('longitude', String(lng));
    ocmUrl.searchParams.set('distance', String(radiusKm));
    ocmUrl.searchParams.set('distanceunit', 'KM');
    ocmUrl.searchParams.set('maxresults', String(maxResults));
    ocmUrl.searchParams.set('compact', 'true');
    ocmUrl.searchParams.set('verbose', 'false');
    ocmUrl.searchParams.set('key', apiKey);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7500);

    try {
      const response = await fetch(ocmUrl.toString(), {
        headers: {
          'User-Agent': 'ChargeGoh-EV-App/1.0',
          Accept: 'application/json',
          'X-API-Key': apiKey,
        },
        signal: controller.signal,
        next: { revalidate: 60 },
      });

      clearTimeout(timeoutId);

      if (!response.ok) return [];

      const rawData = await response.json();
      if (!Array.isArray(rawData)) return [];

      return rawData.map((raw) => normalizeOcmPoi(raw, lat, lng));
    } catch {
      clearTimeout(timeoutId);
      return [];
    }
  };

  // 2. Fetch from OpenStreetMap Overpass
  const fetchOsmPromise = async (): Promise<NormalizedStation[]> => {
    try {
      const res = await fetchOverpassChargingStations(lat, lng, radiusKm, 7000);
      return res.stations || [];
    } catch {
      return [];
    }
  };

  // 3. Execute concurrently
  const [ocmResult, osmResult] = await Promise.allSettled([
    fetchOcmPromise(),
    fetchOsmPromise(),
  ]);

  const ocmStations = ocmResult.status === 'fulfilled' ? ocmResult.value : [];
  const osmStations = osmResult.status === 'fulfilled' ? osmResult.value : [];

  // 4. Merge and Deduplicate
  const { stations: mergedStations, duplicatesCount } = mergeAndDeduplicateStations(
    ocmStations,
    osmStations,
    lat,
    lng
  );

  const metrics: AggregationMetrics = {
    ocmCount: ocmStations.length,
    osmCount: osmStations.length,
    duplicatesRemoved: duplicatesCount,
    finalCount: mergedStations.length,
    providers: {
      ocm: ocmStations.length > 0,
      osm: osmStations.length > 0,
    },
  };

  let warning: string | undefined;
  if (mergedStations.length === 0) {
    warning = 'No charging stations found within the specified search radius.';
  }

  return {
    stations: mergedStations,
    metrics,
    warning,
  };
}
