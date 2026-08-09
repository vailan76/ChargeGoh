'use client';

import React from 'react';
import { AiChatInterface } from '@/components/ai/AiChatInterface';

export default function AiAssistantPage() {
  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            AI EV Copilot & Smart Charging
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Personalized charging curve math, real-world highway range estimates, and battery health advice.
          </p>
        </div>
      </div>

      <AiChatInterface />
    </div>
  );
}
