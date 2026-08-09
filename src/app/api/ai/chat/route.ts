import { NextRequest, NextResponse } from 'next/server';
import { processAiQuery, AiChatContext } from '@/lib/services/ai-service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, context } = body;

    // 1. Cost & Input Validation: max 500 characters
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid question.' },
        { status: 400 }
      );
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > 500) {
      return NextResponse.json(
        {
          success: false,
          error: 'Message exceeds the maximum limit of 500 characters for safety and cost control.',
        },
        { status: 400 }
      );
    }

    // 2. Privacy & Sanitized Context
    const sanitizedContext: AiChatContext = {
      activeVehicle: context?.activeVehicle || null,
      currentBatteryPercent: typeof context?.currentBatteryPercent === 'number' ? context.currentBatteryPercent : null,
      estimatedRemainingKm: typeof context?.estimatedRemainingKm === 'number' ? context.estimatedRemainingKm : null,
      healthSummary: context?.healthSummary || null,
      bestStation: context?.bestStation || null,
      destination: typeof context?.destination === 'string' ? context.destination.slice(0, 100) : null,
    };

    // 3. Process query through safe, grounded AI Service
    const aiResult = await processAiQuery(trimmedMessage, sanitizedContext);

    return NextResponse.json({
      success: true,
      message: aiResult.message,
      suggestedPrompts: aiResult.suggestedPrompts,
      groundedSource: aiResult.groundedSource,
    });
  } catch (error: any) {
    console.error('[ChargeGoh AI Route Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'ChargeGoh AI is temporarily unavailable. Please try again.',
        suggestedPrompts: ['What charger does my EV use?', 'How much range do I have?'],
      },
      { status: 500 }
    );
  }
}
