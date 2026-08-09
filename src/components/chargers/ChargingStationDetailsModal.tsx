'use client';

import React from 'react';
import { NormalizedStation } from '@/lib/types/charging';
import { EVVehicle } from '@/lib/types';
import { checkChargerCompatibility } from '@/lib/services/compatibility-engine';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  Clock,
  DollarSign,
  Info,
  ShieldCheck,
} from 'lucide-react';

interface ChargingStationDetailsModalProps {
  station: NormalizedStation | null;
  activeVehicle: EVVehicle | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ChargingStationDetailsModal: React.FC<ChargingStationDetailsModalProps> = ({
  station,
  activeVehicle,
  isOpen,
  onClose,
}) => {
  if (!station) return null;

  const compatibility = checkChargerCompatibility(activeVehicle, station);

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={station.name}
      description={`⚡ ${station.operator} • ${station.distanceKm} km away`}
      maxWidth="xl"
    >
      <div className="space-y-5 text-xs text-gray-300 max-h-[75vh] overflow-y-auto pr-1">
        {/* VEHICLE-AWARE COMPATIBILITY BANNER */}
        <div
          className={`p-4 rounded-2xl border ${
            compatibility.status === 'compatible'
              ? 'bg-[#00FF66]/10 border-[#00FF66]/30 text-[#00FF66]'
              : compatibility.status === 'unknown'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <div className="flex items-center gap-2.5 mb-1.5 font-bold text-sm">
            {compatibility.status === 'compatible' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
            {compatibility.status === 'unknown' && <AlertTriangle className="w-5 h-5 shrink-0" />}
            {compatibility.status === 'incompatible' && <XCircle className="w-5 h-5 shrink-0" />}
            <span>
              {compatibility.status === 'compatible'
                ? `✓ Compatible with your ${activeVehicle?.brand || 'EV'} ${activeVehicle?.model || ''}`
                : compatibility.status === 'unknown'
                ? '⚠ Vehicle Compatibility Uncertain'
                : '✕ Not Compatible with your EV'}
            </span>
          </div>
          <p className="text-gray-300 text-xs leading-relaxed">
            {compatibility.reason}
          </p>
        </div>

        {/* Location & Address */}
        <div className="p-3.5 rounded-xl bg-[#121218] border border-white/10 space-y-1">
          <div className="flex items-center gap-1.5 text-gray-400 font-semibold text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-[#00FF66]" />
            <span>Station Location & Address</span>
          </div>
          <p className="text-white font-medium text-xs">{station.address}</p>
          <span className="text-[10px] text-gray-500 block">
            Coordinates: {station.latitude.toFixed(5)}, {station.longitude.toFixed(5)}
          </span>
        </div>

        {/* Charging Plugs & Ports Breakdown */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white text-xs">Available Charging Points</span>
            <span className="text-[10px] text-gray-400">{station.connectors.length} Plugs Configured</span>
          </div>

          <div className="space-y-2">
            {station.connectors.map((conn, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold font-mono text-xs">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block text-xs">{conn.type} ({conn.rawTypeName})</span>
                    <span className="text-[10px] text-gray-400">
                      {conn.currentType} Charging • Status: {conn.status}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-extrabold text-[#00FF66] text-sm">{conn.powerKw} kW</span>
                  <span className="text-[10px] text-gray-400 block">{conn.quantity} Available</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing & Operating Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-[#121218] border border-white/10 space-y-1">
            <div className="flex items-center gap-1 text-gray-400 font-semibold text-[11px]">
              <DollarSign className="w-3.5 h-3.5 text-[#00FF66]" />
              <span>Pricing & Tariff</span>
            </div>
            <p className="text-white text-xs">{station.costDescription}</p>
          </div>

          <div className="p-3 rounded-xl bg-[#121218] border border-white/10 space-y-1">
            <div className="flex items-center gap-1 text-gray-400 font-semibold text-[11px]">
              <Clock className="w-3.5 h-3.5 text-[#00FF66]" />
              <span>Access & Operating Hours</span>
            </div>
            <p className="text-white text-xs">{station.usageHours}</p>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 gap-3">
          <Button variant="ghost" size="md" onClick={onClose}>
            Close
          </Button>

          <Button
            variant="neon"
            size="md"
            onClick={handleGetDirections}
            leftIcon={<Navigation className="w-4 h-4" />}
          >
            Get Directions in Maps
          </Button>
        </div>
      </div>
    </Modal>
  );
};
