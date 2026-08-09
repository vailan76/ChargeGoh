import { NextRequest, NextResponse } from 'next/server';
import { searchVehicles } from '@/lib/services/vehicle-intelligence-service';
import { VehicleCategory } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const category = (searchParams.get('category') as VehicleCategory) || undefined;

    const results = await searchVehicles(query, category);

    return NextResponse.json({
      success: true,
      query,
      count: results.length,
      results,
    });
  } catch (error: any) {
    console.error('[Vehicle Search API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Vehicle information is temporarily unavailable.',
        results: [],
      },
      { status: 500 }
    );
  }
}
