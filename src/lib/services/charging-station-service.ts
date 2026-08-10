import { NormalizedStation, StationConnector, StationStatus } from '../types/charging';
import { ConnectorType } from '../types';

// Map OCM ConnectionTypeID to standard ChargeGo ConnectorTypes
const OCM_CONNECTOR_MAP: Record<number, { type: ConnectorType; name: string; current: 'AC' | 'DC' }> = {
  33: { type: 'CCS2', name: 'CCS Type 2 Combo', current: 'DC' },
  25: { type: 'Type 2', name: 'Type 2 (Mennekes)', current: 'AC' },
  27: { type: 'NACS', name: 'Tesla Supercharger / NACS', current: 'DC' },
  2: { type: 'CHAdeMO', name: 'CHAdeMO DC', current: 'DC' },
  1036: { type: 'GB/T', name: 'GB/T Fast DC', current: 'DC' },
  1037: { type: 'GB/T', name: 'GB/T AC Standard', current: 'AC' },
  0: { type: 'Type 2', name: 'Universal AC Standard', current: 'AC' },
};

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
 * Normalizes raw Open Charge Map POI data into a clean, strongly-typed ChargeGo station model
 */
export function normalizeOcmPoi(
  raw: any,
  userLat: number,
  userLng: number
): NormalizedStation {
  const addressInfo = raw.AddressInfo || {};
  const operatorInfo = raw.OperatorInfo || {};
  const statusType = raw.StatusType || {};

  const stationLat = Number(addressInfo.Latitude) || userLat;
  const stationLng = Number(addressInfo.Longitude) || userLng;

  // Calculate distance
  const distanceKm =
    typeof addressInfo.Distance === 'number' && addressInfo.Distance > 0
      ? Math.round(addressInfo.Distance * 10) / 10
      : calculateHaversineDistance(userLat, userLng, stationLat, stationLng);

  // Normalize Connectors
  const rawConnections: any[] = Array.isArray(raw.Connections) ? raw.Connections : [];
  const connectors: StationConnector[] = rawConnections.map((c: any, index: number) => {
    const connTypeId = c.ConnectionTypeID || 0;
    const mapping = OCM_CONNECTOR_MAP[connTypeId] || {
      type: (c.ConnectionType?.Title?.includes('CCS') ? 'CCS2' : 'Type 2') as ConnectorType,
      name: c.ConnectionType?.Title || 'Standard Connector',
      current: (c.PowerKW > 22 ? 'DC' : 'AC') as 'AC' | 'DC',
    };

    const powerKw = Number(c.PowerKW) || (mapping.current === 'DC' ? 50 : 7.2);

    return {
      id: String(c.ID || `conn_${index}`),
      type: mapping.type,
      rawTypeName: c.ConnectionType?.Title || mapping.name,
      powerKw: powerKw,
      currentType: c.CurrentType?.Title?.includes('DC') ? 'DC' : mapping.current,
      status: c.StatusType?.Title || 'Operational',
      quantity: Number(c.Quantity) || 1,
    };
  });

  // Default connector if none specified
  if (connectors.length === 0) {
    connectors.push({
      id: 'conn_default',
      type: 'CCS2',
      rawTypeName: 'CCS2 DC Fast / AC Standard',
      powerKw: 50,
      currentType: 'DC',
      status: 'Operational',
      quantity: 2,
    });
  }

  // Determine Status
  let status: StationStatus = 'Operational';
  if (statusType.IsOperational === false) {
    status = 'Temporarily Unavailable';
  } else if (statusType.Title?.includes('Planned')) {
    status = 'Planned';
  }

  const name =
    addressInfo.Title ||
    operatorInfo.Title ||
    'EV Charging Station';

  const operator =
    operatorInfo.Title ||
    (name.includes('Tata') ? 'Tata Power EZ Charge' :
     name.includes('Jio') ? 'Jio-bp pulse' :
     name.includes('Zeon') ? 'Zeon Charging' :
     name.includes('Ather') ? 'Ather Grid' :
     name.includes('Ola') ? 'Ola Hypercharger' :
     name.includes('Statiq') ? 'Statiq' :
     name.includes('ChargeZone') ? 'ChargeZone' : 'Independent EV Network');

  const address = [
    addressInfo.AddressLine1,
    addressInfo.AddressLine2,
    addressInfo.Town || addressInfo.StateOrProvince,
  ]
    .filter(Boolean)
    .join(', ') || 'Public EV Location';

  const city = addressInfo.Town || addressInfo.StateOrProvince || 'Nearby';
  const country = addressInfo.Country?.Title || 'India';

  return {
    id: String(raw.ID || `sta_${Math.random().toString(36).substr(2, 9)}`),
    name,
    operator,
    latitude: stationLat,
    longitude: stationLng,
    address,
    city,
    state: addressInfo.StateOrProvince,
    country,
    postcode: addressInfo.Postcode,
    distanceKm,
    connectors,
    status,
    isAvailable: status === 'Operational',
    accessType: raw.UsageType?.Title || 'Public Access (24/7)',
    costDescription: raw.UsageCost || 'Standard Network Tariff (per kWh)',
    usageHours: addressInfo.AccessComments || 'Open 24 Hours / Daily',
    operatorWebsite: operatorInfo.WebsiteURL,
    dataQualityScore: raw.DataQualityLevel || 3,
    rawSource: 'Open Charge Map',
  };
}

/**
 * Client service to fetch charging stations from local proxy
 */
export async function fetchNearbyStations(
  lat: number,
  lng: number,
  radiusKm = 25,
  signal?: AbortSignal
): Promise<{ stations: NormalizedStation[]; source: string; warning?: string }> {
  try {
    const res = await fetch(
      `/api/chargers?lat=${lat}&lng=${lng}&radius=${radiusKm}&maxResults=40`,
      { signal }
    );

    if (!res.ok) {
      return { stations: [], source: 'error', warning: 'Could not fetch stations from server.' };
    }

    const json = await res.json();
    const rawList: any[] = Array.isArray(json.stations) ? json.stations : [];
    const normalized: NormalizedStation[] = rawList.map((item) => {
      if (item && item.connectors && Array.isArray(item.connectors) && typeof item.latitude === 'number') {
        return item as NormalizedStation;
      }
      return normalizeOcmPoi(item, lat, lng);
    });

    // Sort initially by distance
    normalized.sort((a, b) => a.distanceKm - b.distanceKm);

    return {
      stations: normalized,
      source: json.source || 'Open Charge Map',
      warning: json.warning,
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return { stations: [], source: 'aborted' };
    }
    console.warn('fetchNearbyStations client error:', err);
    return { stations: [], source: 'error', warning: 'Connection error loading chargers.' };
  }
}

/**
 * OpenStreetMap Nominatim Geocoding service for searching Indian/Global cities & landmarks
 */
export async function searchLocationGeocoding(
  query: string
): Promise<{ lat: number; lng: number; displayName: string; zoom?: number } | null> {
  if (!query || query.trim().length < 2) return null;

  try {
    const cleanQuery = encodeURIComponent(query.trim());
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${cleanQuery}&limit=1&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'ChargeGoh-EV-App/1.0',
          'Accept-Language': 'en',
        },
      }
    );

    if (!res.ok) return null;

    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const first = data[0];
      const type = first.type || first.class || '';
      
      // Determine optimal zoom level based on place hierarchy
      let zoom = 13;
      if (['city', 'administrative', 'state', 'county'].includes(type)) {
        zoom = 12;
      } else if (['suburb', 'town', 'neighbourhood', 'village'].includes(type)) {
        zoom = 13;
      } else if (['road', 'street', 'highway', 'building', 'amenity', 'landmark'].includes(type)) {
        zoom = 15;
      }

      return {
        lat: parseFloat(first.lat),
        lng: parseFloat(first.lon),
        displayName: first.display_name,
        zoom,
      };
    }
    return null;
  } catch (err) {
    console.warn('Nominatim geocoding error:', err);
    return null;
  }
}

export interface LocationSuggestion {
  displayName: string;
  primaryText: string;
  secondaryText: string;
  lat: number;
  lng: number;
  type?: string;
}

/**
 * OpenStreetMap Nominatim multi-result location suggestions for Google Maps style autocomplete
 */
export async function searchLocationSuggestions(
  query: string,
  limit = 5
): Promise<LocationSuggestion[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const cleanQuery = encodeURIComponent(query.trim());
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${cleanQuery}&limit=${limit}&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'ChargeGoh-EV-App/1.0',
          'Accept-Language': 'en',
        },
      }
    );

    if (!res.ok) return [];

    const data = await res.json();
    if (!Array.isArray(data)) return [];

    return data.map((item: any) => {
      const parts = (item.display_name || '').split(',').map((p: string) => p.trim());
      const primaryText = parts[0] || item.name || 'Location';
      const secondaryText = parts.slice(1, 4).join(', ') || parts.slice(1).join(', ') || '';

      return {
        displayName: item.display_name,
        primaryText,
        secondaryText,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type || item.class || '',
      };
    });
  } catch (err) {
    console.warn('Nominatim autocomplete error:', err);
    return [];
  }
}
