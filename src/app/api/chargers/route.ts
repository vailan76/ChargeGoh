import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * ChargeGoh Server-Side Charging Stations Proxy API
 * Proxies requests to Open Charge Map API to protect API credentials and handle CORS
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radius = searchParams.get('radius') || '25';
    const maxResults = searchParams.get('maxResults') || '40';

    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Latitude and Longitude parameters are required.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPEN_CHARGE_MAP_API_KEY || '';

    console.log(`[ChargeGoh API] Request started for coordinates: [lat: ${lat}, lng: ${lng}], radius: ${radius} km`);
    console.log(`[ChargeGoh API] API Key present in environment: ${Boolean(apiKey)}`);

    if (!apiKey) {
      console.warn('[ChargeGoh API] Missing OPEN_CHARGE_MAP_API_KEY in environment variables.');
      return NextResponse.json(
        {
          stations: [],
          status: 403,
          isKeyMissing: true,
          warning:
            'Open Charge Map API key is required. Please register a free API key at https://openchargemap.org/site/develop/api and add OPEN_CHARGE_MAP_API_KEY to your .env.local file.',
          count: 0,
        },
        { status: 200 }
      );
    }

    const ocmUrl = new URL('https://api.openchargemap.io/v3/poi/');
    ocmUrl.searchParams.set('output', 'json');
    ocmUrl.searchParams.set('latitude', lat);
    ocmUrl.searchParams.set('longitude', lng);
    ocmUrl.searchParams.set('distance', radius);
    ocmUrl.searchParams.set('distanceunit', 'KM');
    ocmUrl.searchParams.set('maxresults', maxResults);
    ocmUrl.searchParams.set('compact', 'true');
    ocmUrl.searchParams.set('verbose', 'false');
    ocmUrl.searchParams.set('key', apiKey);

    const headers: Record<string, string> = {
      'User-Agent': 'ChargeGoh-EV-App/1.0',
      Accept: 'application/json',
      'X-API-Key': apiKey,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    try {
      const response = await fetch(ocmUrl.toString(), {
        headers,
        signal: controller.signal,
        next: { revalidate: 60 },
      });

      clearTimeout(timeoutId);

      console.log(`[ChargeGoh API] Open Charge Map HTTP Status: ${response.status}`);

      if (!response.ok) {
        const errorBody = await response.text();
        console.warn(`[ChargeGoh API] Open Charge Map returned error (${response.status}):`, errorBody.slice(0, 200));

        if (response.status === 401 || response.status === 403) {
          return NextResponse.json(
            {
              stations: [],
              status: response.status,
              isKeyMissing: true,
              warning:
                'Open Charge Map API key rejected or invalid. Please check OPEN_CHARGE_MAP_API_KEY in .env.local.',
              count: 0,
            },
            { status: 200 }
          );
        }

        return NextResponse.json(
          {
            stations: [],
            status: response.status,
            warning: `Charging station registry returned HTTP ${response.status}.`,
            count: 0,
          },
          { status: 200 }
        );
      }

      const data = await response.json();
      const stationsList = Array.isArray(data) ? data : [];
      console.log(`[ChargeGoh API] Successfully received ${stationsList.length} stations from Open Charge Map.`);

      return NextResponse.json({
        stations: stationsList,
        count: stationsList.length,
        status: 200,
        source: 'Open Charge Map API',
      });
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      console.warn('[ChargeGoh API] Open Charge Map fetch timeout or network error:', fetchError.message);
      return NextResponse.json({
        stations: [],
        warning: 'Network timeout connecting to Open Charge Map registry.',
        count: 0,
        status: 504,
      });
    }
  } catch (error: any) {
    console.error('[ChargeGoh API] Server error in /api/chargers:', error);
    return NextResponse.json(
      { error: 'Internal Server Error while discovering charging stations.', stations: [] },
      { status: 500 }
    );
  }
}
