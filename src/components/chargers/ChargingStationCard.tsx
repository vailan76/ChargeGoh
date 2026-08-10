'use client';

import React from 'react';
import { NormalizedStation } from '@/lib/types/charging';
import { EVVehicle } from '@/lib/types';
import { checkChargerCompatibility } from '@/lib/services/compatibility-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useEV } from '@/lib/context/ev-context';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Star,
  Clock,
  Sparkles,
} from 'lucide-react';

interface ChargingStationCardProps {
  station: NormalizedStation;
  activeVehicle: EVVehicle | null;
  isSelected?: boolean;
  onSelect: (station: NormalizedStation) => void;
  onOpenDetails: (station: NormalizedStation) => void;
}

export const ChargingStationCard: React.FC<ChargingStationCardProps> = ({
  station,
  activeVehicle,
  isSelected = false,
  onSelect,
  onOpenDetails,
}) => {
  const { isFavoriteCharger, toggleFavoriteCharger, recentlyUsedStationIds, markStationAsUsed } = useEV();
  const compatibility = checkChargerCompatibility(activeVehicle, station);
  const isFav = isFavoriteCharger(station.id);
  const isRecentlyUsed = recentlyUsedStationIds.includes(station.id);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteCharger({
      id: station.id,
      name: station.name,
      operator: station.operator,
      address: station.address,
      connectorType: station.connectors?.[0]?.type || 'CCS2',
    });
  };

  const handleGetDirections = (e: React.MouseEvent) => {
    e.stopPropagation();
    markStationAsUsed(station.id);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card
      id={`station-card-${station.id}`}
      onClick={() => onSelect(station)}
      className={`p-4 sm:p-5 cursor-pointer transition-all duration-200 relative overflow-hidden ${
        isSelected
          ? 'border-[#00FF66] bg-[#0D0D16] shadow-[0_0_25px_rgba(0,255,102,0.22)] scale-[1.01]'
          : 'border-white/10 bg-[#0D0D12] hover:border-white/20 hover:bg-[#12121A]'
      }`}
    >
      {/* Top Header: Operator, Tags & Favorite Star */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 truncate">
          <span className="text-[11px] font-mono font-semibold text-gray-400 truncate">
            ⚡ {station.operator}
          </span>
          {station.rawSource === 'OCM+OSM' && (
            <span className="px-2 py-0.5 rounded-md bg-[#00FF66]/10 border border-[#00FF66]/30 text-[#00FF66] text-[10px] font-mono font-bold flex items-center gap-1 shrink-0">
              <Sparkles className="w-2.5 h-2.5" />
              Multi-Source
            </span>
          )}
          {station.rawSource === 'OSM' && (
            <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-mono font-medium flex items-center gap-1 shrink-0">
              OSM
            </span>
          )}
          {isRecentlyUsed && (
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono font-bold flex items-center gap-1 shrink-0">
              <Clock className="w-2.5 h-2.5" />
              Recently Used
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-white px-2 py-0.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#00FF66]" />
            <span>{station.distanceKm} km</span>
          </span>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
            className={`p-1.5 rounded-lg border transition-all ${
              isFav
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-amber-400 hover:bg-white/10'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Station Name */}
      <h3 className="text-base font-bold text-white mb-1.5 leading-snug">
        {station.name}
      </h3>

      {/* Address */}
      <p className="text-xs text-gray-400 line-clamp-1 mb-3">
        {station.address}
      </p>

      {/* COMPATIBILITY UX BANNER */}
      <div className="mb-3.5">
        {compatibility.status === 'compatible' && (
          <div className="p-2.5 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/30 text-xs text-[#00FF66] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">✓ Compatible with your EV</span>
              <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">
                {compatibility.reason}
              </p>
            </div>
          </div>
        )}

        {compatibility.status === 'unknown' && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-400 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">⚠ Compatibility couldn&apos;t be verified</span>
              <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">
                {compatibility.reason}
              </p>
            </div>
          </div>
        )}

        {compatibility.status === 'incompatible' && (
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">✕ Incompatible plug type</span>
              <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">
                {compatibility.reason}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Plugs & Charging Speed List */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {station.connectors.map((c, idx) => (
          <span
            key={idx}
            className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-gray-200 flex items-center gap-1.5"
          >
            <span className="font-bold text-[#00FF66]">{c.type}</span>
            <span className="text-gray-400">•</span>
            <span>{c.powerKw} kW {c.currentType}</span>
          </span>
        ))}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10 gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            markStationAsUsed(station.id);
            onOpenDetails(station);
          }}
          className="text-xs font-semibold text-gray-300 hover:text-[#00FF66] transition-colors inline-flex items-center gap-1"
        >
          <span>View Details</span>
          <ExternalLink className="w-3 h-3" />
        </button>

        <Button
          variant="neon"
          size="sm"
          onClick={handleGetDirections}
          leftIcon={<Navigation className="w-3.5 h-3.5" />}
        >
          Directions
        </Button>
      </div>
    </Card>
  );
};
