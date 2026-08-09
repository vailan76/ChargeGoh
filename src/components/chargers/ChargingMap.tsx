'use client';

import React, { useEffect, useRef } from 'react';
import { NormalizedStation, CompatibilityResult } from '@/lib/types/charging';
import { EVVehicle } from '@/lib/types';
import { checkChargerCompatibility } from '@/lib/services/compatibility-engine';
import { Locate, Navigation, Zap, AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react';

interface ChargingMapProps {
  userLat: number;
  userLng: number;
  stations: NormalizedStation[];
  activeVehicle: EVVehicle | null;
  selectedStationId?: string | null;
  onSelectStation: (station: NormalizedStation) => void;
  onRecenterUser: () => void;
  isLoading?: boolean;
}

export const ChargingMap: React.FC<ChargingMapProps> = ({
  userLat,
  userLng,
  stations,
  activeVehicle,
  selectedStationId,
  onSelectStation,
  onRecenterUser,
  isLoading = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);

  // Initialize Leaflet Map on Client
  useEffect(() => {
    let isMounted = true;

    const initLeaflet = async () => {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;

      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      if (!isMounted) return;

      if (!mapInstanceRef.current && mapContainerRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [userLat, userLng],
          zoom: 13,
          zoomControl: false,
          attributionControl: false,
        });

        // Dark-mode OpenStreetMap CartoDB Tiles
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          maxZoom: 19,
          subdomains: 'abcd',
        }).addTo(map);

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        const markersLayer = L.layerGroup().addTo(map);
        markersLayerRef.current = markersLayer;
        mapInstanceRef.current = map;
      }
    };

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update User Location Marker & View
  useEffect(() => {
    const updateUserMarker = async () => {
      if (!mapInstanceRef.current) return;
      const L = (await import('leaflet')).default;

      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
      }

      // Pulsing user location radar icon
      const userIcon = L.divIcon({
        className: 'custom-user-marker',
        html: `
          <div class="relative flex items-center justify-center w-8 h-8">
            <div class="absolute w-8 h-8 rounded-full bg-[#00FF66] opacity-30 animate-ping"></div>
            <div class="w-4 h-4 rounded-full bg-[#00FF66] border-2 border-white shadow-[0_0_12px_#00FF66]"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      userMarkerRef.current = L.marker([userLat, userLng], { icon: userIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          `<div class="p-1 text-xs font-bold text-gray-900">📍 You are here</div>`,
          { closeButton: false }
        );
    };

    updateUserMarker();
  }, [userLat, userLng]);

  // Update Station Markers & Popups with Compatibility Colors
  useEffect(() => {
    const updateMarkers = async () => {
      if (!mapInstanceRef.current || !markersLayerRef.current) return;
      const L = (await import('leaflet')).default;

      markersLayerRef.current.clearLayers();

      stations.forEach((station) => {
        const compatibility = checkChargerCompatibility(activeVehicle, station);
        const isSelected = selectedStationId === station.id;

        // Visual marker style based on verified compatibility
        let bgHex = '#00FF66';
        let strokeHex = '#00FF66';
        let glowShadow = '0 0 15px rgba(0, 255, 102, 0.6)';

        if (compatibility.status === 'incompatible') {
          bgHex = '#EF4444';
          strokeHex = '#EF4444';
          glowShadow = '0 0 10px rgba(239, 68, 68, 0.4)';
        } else if (compatibility.status === 'unknown') {
          bgHex = '#F59E0B';
          strokeHex = '#F59E0B';
          glowShadow = '0 0 10px rgba(245, 158, 11, 0.4)';
        }

        const size = isSelected ? 38 : 30;
        const iconHtml = `
          <div class="relative flex items-center justify-center transition-transform ${isSelected ? 'scale-125 z-50' : 'hover:scale-110'}" style="width: ${size}px; height: ${size}px;">
            <div class="w-full h-full rounded-2xl flex items-center justify-center border-2 shadow-2xl" style="background-color: #0D0D14; border-color: ${strokeHex}; box-shadow: ${glowShadow};">
              <svg width="${size * 0.5}" height="${size * 0.5}" viewBox="0 0 24 24" fill="${bgHex}" stroke="${bgHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
            ${
              compatibility.status === 'compatible'
                ? `<div class="absolute -top-1 -right-1 w-3 h-3 bg-[#00FF66] rounded-full border border-black flex items-center justify-center text-[7px] font-extrabold text-black">✓</div>`
                : ''
            }
          </div>
        `;

        const customMarkerIcon = L.divIcon({
          className: 'custom-station-pin',
          html: iconHtml,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -size / 2],
        });

        const marker = L.marker([station.latitude, station.longitude], {
          icon: customMarkerIcon,
        }).addTo(markersLayerRef.current);

        // Interactive Popup Snippet
        const primaryConn = station.connectors[0];
        const statusBadgeColor =
          compatibility.status === 'compatible'
            ? 'color: #00FF66;'
            : compatibility.status === 'unknown'
            ? 'color: #F59E0B;'
            : 'color: #EF4444;';

        const popupContent = `
          <div style="font-family: sans-serif; padding: 4px; min-width: 190px;">
            <div style="font-size: 13px; font-weight: 800; color: #111; margin-bottom: 2px;">
              ${station.name}
            </div>
            <div style="font-size: 11px; color: #555; margin-bottom: 6px;">
              ⚡ ${station.operator} • <strong>${station.distanceKm} km away</strong>
            </div>
            <div style="font-size: 11px; font-weight: 700; ${statusBadgeColor} margin-bottom: 6px;">
              ${
                compatibility.status === 'compatible'
                  ? '✓ Compatible with your EV'
                  : compatibility.status === 'unknown'
                  ? '⚠ Compatibility uncertain'
                  : '✕ Incompatible connector'
              }
            </div>
            <div style="font-size: 10px; color: #666; background: #f3f4f6; padding: 4px 6px; border-radius: 6px; margin-bottom: 8px;">
              ${primaryConn ? `${primaryConn.type} · ${primaryConn.powerKw} kW` : 'Standard EV Plug'}
            </div>
            <button id="btn-station-${station.id}" style="width: 100%; background: #070709; color: #00FF66; border: 1px solid #00FF66; font-size: 11px; font-weight: bold; padding: 6px; border-radius: 8px; cursor: pointer;">
              View Full Details
            </button>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on('click', () => {
          onSelectStation(station);
          const cardElement = document.getElementById(`station-card-${station.id}`);
          if (cardElement) {
            cardElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });

        marker.on('popupopen', () => {
          const btn = document.getElementById(`btn-station-${station.id}`);
          if (btn) {
            btn.onclick = () => onSelectStation(station);
          }
        });

        if (isSelected) {
          marker.openPopup();
          mapInstanceRef.current.panTo([station.latitude, station.longitude], {
            animate: true,
            duration: 0.6,
          });
        }
      });
    };

    updateMarkers();
  }, [stations, activeVehicle, selectedStationId]);

  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[600px] rounded-3xl overflow-hidden border border-white/15 bg-[#0A0A0F] shadow-2xl">
      {/* Leaflet Map DOM Node */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Map Controls & Overlays */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <div className="px-3.5 py-1.5 rounded-xl bg-[#0D0D14]/90 backdrop-blur-md border border-white/10 text-xs font-mono text-gray-300 flex items-center gap-2 shadow-xl">
          <div className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
          <span>{stations.length} Chargers Found</span>
        </div>
      </div>

      {/* Re-center to my location floating button */}
      <div className="absolute top-4 right-4 z-10">
        <button
          type="button"
          onClick={onRecenterUser}
          className="p-3 rounded-2xl bg-[#0D0D14]/90 backdrop-blur-md border border-white/15 text-white hover:text-[#00FF66] hover:border-[#00FF66] transition-all shadow-xl flex items-center gap-2 text-xs font-semibold"
          title="Re-center map to my GPS location"
        >
          <Locate className="w-4 h-4 text-[#00FF66]" />
          <span className="hidden sm:inline">My Location</span>
        </button>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#070709]/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin shadow-[0_0_20px_#00FF66]" />
          <span className="text-xs font-mono font-bold text-[#00FF66] tracking-wider">
            DISCOVERING NEARBY CHARGERS...
          </span>
        </div>
      )}
    </div>
  );
};
