'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { History } from 'lucide-react';
import { useEV } from '@/lib/context/ev-context';

export default function HistoryPage() {
  const { activeVehicle, weeklyCheckIns } = useEV();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Charging History & Analytics</h1>
          <p className="text-xs text-gray-400 mt-0.5">Historical charging sessions and weekly check-in records</p>
        </div>
        <Badge variant="neutral">Logged Sessions: {weeklyCheckIns.length}</Badge>
      </div>

      <Card className="p-6 bg-[#0D0D12]">
        <h3 className="text-base font-bold text-white mb-4">Weekly Check-in Logbook</h3>
        {weeklyCheckIns.length === 0 ? (
          <p className="text-xs text-gray-400 py-4 text-center">No weekly check-ins recorded yet. Perform a check-in from your dashboard!</p>
        ) : (
          <div className="space-y-3">
            {weeklyCheckIns.map((item) => (
              <div key={item.id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                <div>
                  <span className="text-white font-bold block">{item.distanceTravelledKm} km Travelled</span>
                  <span className="text-gray-400 text-[10px]">{item.chargingSessionsCount} sessions • Rating: {item.avgPerformanceRating}/5 ★</span>
                </div>
                <span className="text-gray-400 font-mono text-[11px]">{item.date}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
