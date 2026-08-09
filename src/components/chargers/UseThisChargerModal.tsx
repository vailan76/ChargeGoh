'use client';

import React from 'react';
import { RankedStation } from '@/lib/services/smart-discovery-engine';
import { EVVehicle } from '@/lib/types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  Zap,
  Battery,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

interface UseThisChargerModalProps {
  rankedStation: RankedStation | null;
  activeVehicle: EVVehicle | null;
  isOpen: boolean;
  onClose: () => void;
}

export const UseThisChargerModal: React.FC<UseThisChargerModalProps> = ({
  rankedStation,
  activeVehicle,
  isOpen,
  onClose,
}) => {
  if (!rankedStation) return null;

  const st = rankedStation.station;

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${st.latitude},${st.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Charging Destination Selected"
      description="Route & battery planning preview for this charging session."
      maxWidth="lg"
    >
      <div className="space-y-5 text-xs text-gray-300">
        {/* Selected Charger Card */}
        <div className="p-4 rounded-2xl bg-[#12121A] border border-[#00FF66]/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-[#00FF66] font-bold">
              SELECTED CHARGER
            </span>
            <Badge variant="compatible" size="sm">
              🟢 Confirmed Compatible
            </Badge>
          </div>
          <h3 className="text-lg font-bold text-white">{st.name}</h3>
          <p className="text-xs text-gray-400 font-mono">
            {st.operator} • {st.address}, {st.city}
          </p>
        </div>

        {/* Vehicle & Battery Preview */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
          <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 uppercase block">Your Vehicle</span>
            <span className="text-white font-bold text-xs truncate block">
              {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'Your EV'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 uppercase block">Distance</span>
            <span className="text-white font-bold text-sm">{st.distanceKm} km</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
            <span className="text-[10px] text-gray-400 uppercase block">Arrival Battery</span>
            <span className="text-[#00FF66] font-bold text-sm">
              ~{rankedStation.estimatedArrivalBatteryPercent}% SoC
            </span>
          </div>
        </div>

        {/* Planning Disclaimer */}
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-gray-400 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0 mt-0.5" />
          <p>
            This session is configured for smart navigation and range feasibility planning. Public charging access remains open and first-come-first-served.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Back to Map
          </Button>

          <Button
            variant="neon"
            size="md"
            onClick={handleGetDirections}
            leftIcon={<Navigation className="w-4 h-4" />}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Start GPS Directions
          </Button>
        </div>
      </div>
    </Modal>
  );
};
