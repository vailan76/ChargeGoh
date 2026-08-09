import { NextRequest, NextResponse } from 'next/server';
import { getVehicleById } from '@/lib/services/vehicle-intelligence-service';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const vehicle = await getVehicleById(id);

    if (!vehicle) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vehicle specification not found.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      vehicle,
    });
  } catch (error: any) {
    console.error('[Vehicle Details API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Vehicle information is temporarily unavailable.',
      },
      { status: 500 }
    );
  }
}
