'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useEV } from '@/lib/context/ev-context';
import { CalendarCheck, Star, CheckCircle2 } from 'lucide-react';

export const CheckInModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { addWeeklyCheckIn, activeVehicle } = useEV();

  const [distance, setDistance] = useState<number>(240);
  const [sessions, setSessions] = useState<number>(3);
  const [rating, setRating] = useState<number>(5);
  const [notes, setNotes] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addWeeklyCheckIn({
      distanceTravelledKm: Number(distance),
      chargingSessionsCount: Number(sessions),
      avgPerformanceRating: Number(rating),
      notes: notes || undefined,
    });
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Weekly EV Check-In"
      description={`Help ChargeGoh refine real-world range for your ${activeVehicle ? activeVehicle.model : 'EV'}`}
    >
      {!isSuccess ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Approximate Distance Travelled This Week (km)"
            type="number"
            value={distance}
            onChange={(e) => setDistance(Number(e.target.value))}
            required
          />

          <Input
            label="Charging Sessions Completed"
            type="number"
            value={sessions}
            onChange={(e) => setSessions(Number(e.target.value))}
            required
          />

          <div>
            <label className="text-xs font-medium text-gray-300 block mb-1.5">
              Overall EV Performance This Week (1-5 Stars)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`p-2 rounded-xl border transition-all ${
                    rating >= star
                      ? 'border-[#00FF66] bg-[#00FF66]/10 text-[#00FF66]'
                      : 'border-white/10 bg-white/5 text-gray-500'
                  }`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Optional Performance Notes"
            placeholder="E.g., Smooth highway drive, fast charged at Tata station."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <Button variant="ghost" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="neon" size="sm" type="submit">
              Submit Check-In
            </Button>
          </div>
        </form>
      ) : (
        <div className="text-center py-6 space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[#00FF66] mx-auto animate-bounce" />
          <h3 className="text-lg font-bold text-white">Check-In Recorded!</h3>
          <p className="text-xs text-gray-400">
            Your real-world performance history has been updated for {activeVehicle?.brand} {activeVehicle?.model}.
          </p>
        </div>
      )}
    </Modal>
  );
};
