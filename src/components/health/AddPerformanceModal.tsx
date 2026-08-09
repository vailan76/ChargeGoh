'use client';

import React, { useState } from 'react';
import { EVVehicle, EVPerformanceRecord } from '@/lib/types';
import { calculatePerformance } from '@/lib/services/performance-engine';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  BatteryCharging,
  Gauge,
  Calendar,
  CloudSun,
  Wind,
  FileText,
  AlertCircle,
  PlusCircle,
  Sparkles,
} from 'lucide-react';

interface AddPerformanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRecord: (record: {
    recordDate: string;
    startingBatteryPercent: number;
    endingBatteryPercent: number;
    distanceKm: number;
    weather?: string;
    drivingConditions?: string;
    climateControlUsed?: boolean;
    drivingMode?: string;
    notes?: string;
  }) => Promise<boolean>;
  activeVehicle: EVVehicle | null;
  initialData?: EVPerformanceRecord | null;
}

export const AddPerformanceModal: React.FC<AddPerformanceModalProps> = ({
  isOpen,
  onClose,
  onSubmitRecord,
  activeVehicle,
  initialData,
}) => {
  const [recordDate, setRecordDate] = useState<string>(
    initialData?.recordDate || new Date().toISOString().split('T')[0]
  );
  const [startBattery, setStartBattery] = useState<string>(
    initialData ? String(initialData.startingBatteryPercent) : '80'
  );
  const [endBattery, setEndBattery] = useState<string>(
    initialData ? String(initialData.endingBatteryPercent) : '35'
  );
  const [distance, setDistance] = useState<string>(
    initialData ? String(initialData.distanceKm) : '95'
  );

  // Optional fields
  const [weather, setWeather] = useState<string>(initialData?.weather || 'Ideal (20-30°C)');
  const [drivingConditions, setDrivingConditions] = useState<string>(
    initialData?.drivingConditions || 'City Commute'
  );
  const [climateControlUsed, setClimateControlUsed] = useState<boolean>(
    initialData?.climateControlUsed ?? true
  );
  const [drivingMode, setDrivingMode] = useState<string>(initialData?.drivingMode || 'Eco / Normal');
  const [notes, setNotes] = useState<string>(initialData?.notes || '');
  const [showOptional, setShowOptional] = useState<boolean>(false);

  const [validationError, setValidationError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Live calculation preview
  const numStart = parseFloat(startBattery);
  const numEnd = parseFloat(endBattery);
  const numDistance = parseFloat(distance);
  const liveCalc = calculatePerformance(numStart, numEnd, numDistance);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!liveCalc.isValid) {
      setValidationError(liveCalc.errorMessage || 'Please check your numerical values.');
      return;
    }

    setIsSubmitting(true);
    const success = await onSubmitRecord({
      recordDate,
      startingBatteryPercent: numStart,
      endingBatteryPercent: numEnd,
      distanceKm: numDistance,
      weather: showOptional ? weather : undefined,
      drivingConditions: showOptional ? drivingConditions : undefined,
      climateControlUsed: showOptional ? climateControlUsed : undefined,
      drivingMode: showOptional ? drivingMode : undefined,
      notes: notes.trim() || undefined,
    });
    setIsSubmitting(false);

    if (success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Performance Record' : 'Record Driving Performance'}
      description={`Log real-world battery usage for your ${activeVehicle?.brand || 'EV'} ${activeVehicle?.model || ''}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs text-gray-300">
        {validationError && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Date of Drive"
            type="date"
            value={recordDate}
            onChange={(e) => setRecordDate(e.target.value)}
            required
          />

          <Input
            label="Start Battery (%)"
            type="number"
            min={1}
            max={100}
            step="0.5"
            placeholder="80"
            value={startBattery}
            onChange={(e) => setStartBattery(e.target.value)}
            required
          />

          <Input
            label="End Battery (%)"
            type="number"
            min={0}
            max={99}
            step="0.5"
            placeholder="35"
            value={endBattery}
            onChange={(e) => setEndBattery(e.target.value)}
            required
          />
        </div>

        <Input
          label="Distance Travelled (km)"
          type="number"
          min={0.5}
          step="0.1"
          placeholder="E.g., 95"
          value={distance}
          onChange={(e) => setDistance(e.target.value)}
          required
        />

        {/* Live Calculation Preview Card */}
        {liveCalc.isValid && (
          <div className="p-4 rounded-2xl bg-[#00FF66]/10 border border-[#00FF66]/30 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#00FF66]" />
                <span>Estimated from your recorded usage:</span>
              </span>
              {liveCalc.isOutlier ? (
                <Badge variant="partial" size="sm">Unusual Reading</Badge>
              ) : (
                <Badge variant="compatible" size="sm">Valid Record</Badge>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 font-mono">
              <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                <span className="text-gray-400 block text-[10px]">Battery Used</span>
                <span className="text-white font-bold text-sm">{liveCalc.batteryUsedPercent}%</span>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                <span className="text-gray-400 block text-[10px]">Efficiency</span>
                <span className="text-[#00FF66] font-bold text-sm">{liveCalc.distancePerPercent} km / %</span>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                <span className="text-gray-400 block text-[10px]">Estimated 100%</span>
                <span className="text-white font-bold text-sm">~{liveCalc.estimatedFullRangeKm} km</span>
              </div>
            </div>

            {liveCalc.outlierReason && (
              <p className="text-[10px] text-amber-300 leading-tight pt-1">
                ⚠️ {liveCalc.outlierReason}
              </p>
            )}
          </div>
        )}

        {/* Optional Context Toggle */}
        <div className="pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setShowOptional(!showOptional)}
            className="text-xs font-semibold text-gray-400 hover:text-white inline-flex items-center gap-1.5"
          >
            <span>{showOptional ? 'Hide Optional Trip Details' : '+ Add Optional Conditions (Weather, AC, Terrain)'}</span>
          </button>
        </div>

        {showOptional && (
          <div className="space-y-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-gray-400 block mb-1">Driving Conditions</label>
                <select
                  value={drivingConditions}
                  onChange={(e) => setDrivingConditions(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0D0D14] border border-white/10 text-xs text-white focus:outline-none focus:border-[#00FF66]"
                >
                  <option value="City Commute">City Commute (Stop & Go)</option>
                  <option value="Highway Express">Highway Express (Constant Speed)</option>
                  <option value="Mixed Urban/Highway">Mixed Urban & Highway</option>
                  <option value="Hilly / Elevation">Hilly / Incline Elevation</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-gray-400 block mb-1">Weather</label>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0D0D14] border border-white/10 text-xs text-white focus:outline-none focus:border-[#00FF66]"
                >
                  <option value="Ideal (20-30°C)">Ideal (20-30°C)</option>
                  <option value="Hot (>35°C)">Hot Summer (&gt;35°C)</option>
                  <option value="Rainy / Monsoon">Rainy / Monsoon Waterlogged</option>
                  <option value="Cold (<15°C)">Cold (&lt;15°C)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <label className="text-[11px] text-gray-300 font-medium">Climate Control (AC / Heater) Active</label>
              <input
                type="checkbox"
                checked={climateControlUsed}
                onChange={(e) => setClimateControlUsed(e.target.checked)}
                className="w-4 h-4 rounded text-[#00FF66] focus:ring-0 bg-black/40 border-white/20"
              />
            </div>

            <Input
              label="Trip Notes (Optional)"
              placeholder="E.g., 4 passengers + full luggage on expressway"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
          <Button variant="ghost" size="md" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="neon"
            size="md"
            type="submit"
            isLoading={isSubmitting}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            {initialData ? 'Update Record' : 'Save Performance Record'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
