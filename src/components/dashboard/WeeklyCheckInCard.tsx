'use client';

import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { CalendarCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useEV } from '@/lib/context/ev-context';
import { CheckInModal } from './CheckInModal';

export const WeeklyCheckInCard: React.FC = () => {
  const { weeklyCheckIns, activeVehicle } = useEV();
  const [modalOpen, setModalOpen] = useState(false);

  const lastCheckIn = weeklyCheckIns.length > 0 ? weeklyCheckIns[0] : null;

  return (
    <>
      <Card className="p-6 bg-[#0D0D12] border-white/15 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Adaptive Learning</span>
                <h3 className="text-base font-bold text-white">Your Weekly EV Check-In</h3>
              </div>
            </div>
            {lastCheckIn && (
              <span className="px-2 py-0.5 rounded-full bg-[#00FF66]/15 text-[#00FF66] text-[10px] font-mono">
                Week Logged
              </span>
            )}
          </div>

          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            Help ChargeGoh understand how your {activeVehicle ? activeVehicle.model : 'EV'} performed this week.
          </p>

          {lastCheckIn ? (
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs space-y-1.5 mb-4">
              <div className="flex items-center justify-between text-gray-300">
                <span>Last Logged Date:</span>
                <span className="text-white font-mono">{lastCheckIn.date}</span>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <span>Weekly Distance:</span>
                <span className="text-[#00FF66] font-bold">{lastCheckIn.distanceTravelledKm} km</span>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-400 mb-4">
              🔔 Your weekly EV check-in prompt is ready. Logging takes under 30 seconds.
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-white/10">
          <Button
            variant="neon"
            size="md"
            className="w-full justify-between"
            onClick={() => setModalOpen(true)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {lastCheckIn ? 'Log New Check-In' : 'Check In Now'}
          </Button>
        </div>
      </Card>

      <CheckInModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
};
