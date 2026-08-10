import { NextRequest, NextResponse } from 'next/server';
import { aggregateChargingStations } from '@/lib/services/charger-aggregator';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * ChargeGoh Dual-Source Charging Stations API
 * Aggregates and deduplicates Open Charge Map (OCM) and OpenStreetMap (OSM / Overpass)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');
    const radiusStr = searchParams.get('radius') || '25';
    const maxResultsStr = searchParams.get('maxResults') || '40';

    if (!latStr || !lngStr) {
      return NextResponse.json(
        { error: 'Latitude and Longitude parameters are required.' },
        { status: 400 }
      );
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    const radius = parseFloat(radiusStr) || 25;
    const maxResults = parseInt(maxResultsStr, 10) || 40;

    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json(
        { error: 'Invalid numeric coordinates provided.' },
        { status: 400 }
      );
    }

    console.log(`[ChargeGoh Dual-Source API] Aggregating OCM + OSM for [${lat}, ${lng}], radius: ${radius} km`);

    const result = await aggregateChargingStations(lat, lng, radius, maxResults);

    console.log(
      `[ChargeGoh Dual-Source API] Completed: OCM=${result.metrics.ocmCount}, OSM=${result.metrics.osmCount}, Deduplicated=${result.metrics.duplicatesRemoved}, Total=${result.stations.length}`
    );

    let sourceLabel = 'Open Charge Map + OpenStreetMap';
    if (result.metrics.providers.ocm && !result.metrics.providers.osm) {
      sourceLabel = 'Open Charge Map';
    } else if (!result.metrics.providers.ocm && result.metrics.providers.osm) {
      sourceLabel = 'OpenStreetMap';
    }

    return NextResponse.json({
      stations: result.stations,
      count: result.stations.length,
      metrics: result.metrics,
      source: sourceLabel,
      warning: result.warning,
      status: 200,
    });
  } catch (error: any) {
    console.error('[ChargeGoh API] Server error in /api/chargers:', error);
    return NextResponse.json(
      { error: 'Internal Server Error while discovering charging stations.', stations: [], count: 0 },
      { status: 500 }
    );
  }
}
