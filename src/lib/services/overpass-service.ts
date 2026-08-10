import { NormalizedStation, StationConnector, StationStatus } from '../types/charging';
import { ConnectorType } from '../types';

/**
 * Public Overpass API Mirrors (Free, No API Key Required)
 */
const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

export interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
}

export interface OverpassResponse {
  version?: number;
  generator?: string;
  elements: OverpassElement[];
  remark?: string;
}

export interface OverpassFetchResult {
  stations: NormalizedStation[];
  count: number;
  status: number;
  source: 'OpenStreetMap / Overpass';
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
  return Math.round(R * c * 10) / 10;
}

/**
 * Normalizes OpenStreetMap tags into standard ChargeGoh connectors
 */
export function parseOsmConnectors(tags: Record<string, string> = {}): StationConnector[] {
  const connectors: StationConnector[] = [];
  let connIndex = 1;

  // 1. CCS2 (DC Fast)
  if (
    tags['socket:type2_combo'] ||
    tags['socket:type2_ccs'] ||
    tags['socket:ccs'] ||
    tags['socket:ccs2']
  ) {
    const qty = parseInt(tags['socket:type2_combo'] || tags['socket:ccs2'] || '1', 10) || 1;
    const power = parseFloat(tags['socket:type2_combo:output'] || tags.maxpower || '50') || 50;
    connectors.push({
      id: `osm_conn_${connIndex++}`,
      type: 'CCS2',
      rawTypeName: 'CCS Type 2 Combo (DC Fast)',
      powerKw: power,
      currentType: 'DC',
      status: 'Operational',
      quantity: qty,
    });
  }

  // 2. Type 2 (AC)
  if (tags['socket:type2'] && tags['socket:type2'] !== 'no') {
    const qty = parseInt(tags['socket:type2'] || '1', 10) || 1;
    const power = parseFloat(tags['socket:type2:output'] || tags.maxpower || '7.4') || 7.4;
    connectors.push({
      id: `osm_conn_${connIndex++}`,
      type: 'Type 2',
      rawTypeName: 'Type 2 Mennekes (AC)',
      powerKw: power,
      currentType: 'AC',
      status: 'Operational',
      quantity: qty,
    });
  }

  // 3. CHAdeMO (DC Fast)
  if (tags['socket:chademo'] && tags['socket:chademo'] !== 'no') {
    const qty = parseInt(tags['socket:chademo'] || '1', 10) || 1;
    const power = parseFloat(tags['socket:chademo:output'] || '50') || 50;
    connectors.push({
      id: `osm_conn_${connIndex++}`,
      type: 'CHAdeMO',
      rawTypeName: 'CHAdeMO (DC Fast)',
      powerKw: power,
      currentType: 'DC',
      status: 'Operational',
      quantity: qty,
    });
  }

  // 4. GB/T (DC / AC)
  if (tags['socket:gbt'] || tags['socket:gb_t']) {
    connectors.push({
      id: `osm_conn_${connIndex++}`,
      type: 'GB/T',
      rawTypeName: 'GB/T Standard',
      powerKw: 30,
      currentType: 'DC',
      status: 'Operational',
      quantity: 1,
    });
  }

  // 5. NACS / Tesla Supercharger
  if (tags['socket:nacs'] || tags['socket:tesla_supercharger']) {
    connectors.push({
      id: `osm_conn_${connIndex++}`,
      type: 'NACS',
      rawTypeName: 'NACS / Tesla Supercharger',
      powerKw: 150,
      currentType: 'DC',
      status: 'Operational',
      quantity: parseInt(tags['socket:nacs'] || '4', 10) || 4,
    });
  }

  // 6. Domestic / 15A 3-pin Socket (Two-wheelers & Light EVs)
  if (
    tags['socket:schuko'] ||
    tags['socket:bs1363'] ||
    tags['socket:15a'] ||
    tags['socket:domestic']
  ) {
    connectors.push({
      id: `osm_conn_${connIndex++}`,
      type: 'Type 2',
      rawTypeName: '15A Domestic EV Socket (AC)',
      powerKw: 3.3,
      currentType: 'AC',
      status: 'Operational',
      quantity: 1,
    });
  }

  // Fallback: If no explicit socket tags were found, infer from station metadata
  if (connectors.length === 0) {
    const nameLower = (tags.name || tags.operator || tags.brand || '').toLowerCase();
    const isTwoWheelerHub =
      nameLower.includes('ather') ||
      nameLower.includes('ola') ||
      tags['motorcycle'] === 'yes';

    if (isTwoWheelerHub) {
      connectors.push({
        id: `osm_conn_default`,
        type: 'Type 2',
        rawTypeName: 'Type 2 / 15A AC Fast Hub',
        powerKw: 3.3,
        currentType: 'AC',
        status: 'Operational',
        quantity: parseInt(tags.capacity || '2', 10) || 2,
      });
    } else {
      // Mark as unconfirmed / unknown connector so compatibility engine does not guess
      connectors.push({
        id: `osm_conn_unspecified`,
        type: 'Proprietary AC/DC',
        rawTypeName: 'Unspecified Public EV Connector',
        powerKw: 0,
        currentType: 'AC',
        status: 'Unknown',
        quantity: parseInt(tags.capacity || '1', 10) || 1,
      });
    }
  }

  return connectors;
}

/**
 * Normalizes an Overpass OSM element into ChargeGoh NormalizedStation
 */
export function normalizeOsmStation(
  element: OverpassElement,
  userLat: number,
  userLng: number
): NormalizedStation | null {
  const tags = element.tags || {};
  const lat = element.lat ?? element.center?.lat;
  const lng = element.lon ?? element.center?.lon;

  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    return null;
  }

  const distanceKm = calculateHaversineDistance(userLat, userLng, lat, lng);
  const connectors = parseOsmConnectors(tags);

  // Determine Operator
  let operator = tags.operator || tags.brand || tags.network;
  const name = tags.name || tags['name:en'] || operator || 'EV Charging Station';

  if (!operator) {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('tata')) operator = 'Tata Power EZ Charge';
    else if (nameLower.includes('jio')) operator = 'Jio-bp pulse';
    else if (nameLower.includes('zeon')) operator = 'Zeon Charging';
    else if (nameLower.includes('ather')) operator = 'Ather Grid';
    else if (nameLower.includes('ola')) operator = 'Ola Hypercharger';
    else if (nameLower.includes('statiq')) operator = 'Statiq';
    else if (nameLower.includes('chargezone')) operator = 'ChargeZone';
    else operator = 'OpenStreetMap Network';
  }

  // Address
  const addressParts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:district'],
    tags['addr:city'],
  ].filter(Boolean);

  const address = addressParts.length > 0 ? addressParts.join(', ') : 'Public Location';
  const city = tags['addr:city'] || tags['addr:district'] || 'Nearby';
  const country = tags['addr:country'] || 'India';

  // Status
  let status: StationStatus = 'Operational';
  if (tags.operational_status === 'broken' || tags.disused === 'yes') {
    status = 'Temporarily Unavailable';
  } else if (tags.construction === 'yes' || tags.proposed === 'yes') {
    status = 'Planned';
  }

  const isFree = tags.fee === 'no';
  const costDescription = isFree
    ? 'Free Public Charging'
    : tags.charge || tags['fee:description'] || 'Standard Network Rates';

  return {
    id: `osm_${element.type}_${element.id}`,
    name,
    operator,
    latitude: lat,
    longitude: lng,
    address,
    city,
    state: tags['addr:state'],
    country,
    postcode: tags['addr:postcode'],
    distanceKm,
    connectors,
    status,
    isAvailable: status === 'Operational',
    accessType: tags.access ? `${tags.access.toUpperCase()} Access` : 'Public Access (24/7)',
    costDescription,
    usageHours: tags.opening_hours || '24/7',
    operatorWebsite: tags.website || tags['contact:website'],
    dataQualityScore: 8.5,
    rawSource: 'OpenStreetMap / Overpass API',
  };
}

/**
 * Server-Side Overpass Query Function
 * Executes Overpass QL for amenity=charging_station with multi-mirror failover and timeout protection
 */
export async function fetchOverpassChargingStations(
  lat: number,
  lng: number,
  radiusKm: number = 25,
  timeoutMs: number = 7000
): Promise<OverpassFetchResult> {
  const radiusMeters = Math.round(radiusKm * 1000);

  // Overpass QL Query
  const query = `
[out:json][timeout:8];
(
  node["amenity"="charging_station"](around:${radiusMeters},${lat},${lng});
  way["amenity"="charging_station"](around:${radiusMeters},${lat},${lng});
);
out center tags;
  `.trim();

  for (const mirror of OVERPASS_MIRRORS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(mirror, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'ChargeGoh-EV-App/1.0',
          Accept: 'application/json',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const json: OverpassResponse = await response.json();
        const rawElements = Array.isArray(json.elements) ? json.elements : [];

        const normalizedStations = rawElements
          .map((el) => normalizeOsmStation(el, lat, lng))
          .filter((st): st is NormalizedStation => st !== null);

        return {
          stations: normalizedStations,
          count: normalizedStations.length,
          status: 200,
          source: 'OpenStreetMap / Overpass',
        };
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      // Failover to next mirror
    }
  }

  // Graceful fallback if Overpass mirrors are unavailable or timeout
  return {
    stations: [],
    count: 0,
    status: 504,
    source: 'OpenStreetMap / Overpass',
    warning: 'Overpass API service temporarily unavailable or timed out.',
  };
}
