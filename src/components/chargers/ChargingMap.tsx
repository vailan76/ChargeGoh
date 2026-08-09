'use client';

import React, { useEffect, useRef } from 'react';
import { NormalizedStation, CompatibilityResult } from '@/lib/types/charging';
import { EVVehicle } from '@/lib/types';
import { checkChargerCompatibility } from '@/lib/services/compatibility-engine';
import { Locate, Navigation, Zap, AlertTriangle, XCircle, CheckCircle2, MapPin } from 'lucide-react';

export interface LocationCoordinates {
  name: string;
  lat: number;
  lng: number;
}

interface ChargingMapProps {
  userLat: number;
  userLng: number;
  userLocationName?: string;
  destination?: LocationCoordinates | null;
  stations: NormalizedStation[];
  activeVehicle: EVVehicle | null;
  selectedStationId?: string | null;
  onSelectStation: (station: NormalizedStation) => void;
  onRecenterUser: () => void;
  isLoading?: boolean;
  mapZoom?: number;
}

export const ChargingMap: React.FC<ChargingMapProps> = ({
  userLat,
  userLng,
  userLocationName = 'Current Location',
  destination = null,
  stations,
  activeVehicle,
  selectedStationId,
  onSelectStation,
  onRecenterUser,
  isLoading = false,
  mapZoom = 13,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const destMarkerRef = useRef<any>(null);
  const stationMarkersMapRef = useRef<Map<string, any>>(new Map());

  // 1. Initialize Leaflet Map on Client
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
          zoom: mapZoom,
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

  // 2. Render Current Location & Destination Pins + Auto-Fit Viewport
  useEffect(() => {
    const updateLocationsAndBounds = async () => {
      if (!mapInstanceRef.current) return;
      if (isNaN(userLat) || isNaN(userLng) || (userLat === 0 && userLng === 0)) return;

      const L = (await import('leaflet')).default;

      // Update Current Location Radar Marker
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
      }

      const userIcon = L.divIcon({
        className: 'custom-user-marker',
        html: `
          <div class="relative flex items-center justify-center w-9 h-9">
            <div class="absolute w-9 h-9 rounded-full bg-[#00FF66] opacity-35 animate-ping"></div>
            <div class="w-5 h-5 rounded-full bg-[#070709] border-2 border-[#00FF66] shadow-[0_0_15px_#00FF66] flex items-center justify-center">
              <div class="w-2 h-2 rounded-full bg-[#00FF66]"></div>
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      userMarkerRef.current = L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 1000 })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          `<div class="p-1.5 text-xs font-bold text-gray-900">📍 Origin: ${userLocationName}</div>`,
          { closeButton: false }
        );

      // Update Destination Marker if specified
      if (destMarkerRef.current) {
        destMarkerRef.current.remove();
        destMarkerRef.current = null;
      }

      if (destination && destination.lat && destination.lng && !isNaN(destination.lat) && !isNaN(destination.lng)) {
        const destIcon = L.divIcon({
          className: 'custom-dest-marker',
          html: `
            <div class="relative flex items-center justify-center w-9 h-9">
              <div class="absolute w-8 h-8 rounded-full bg-cyan-400 opacity-30 animate-pulse"></div>
              <div class="w-6 h-6 rounded-xl bg-cyan-500 text-black border-2 border-white shadow-[0_0_15px_#06b6d4] flex items-center justify-center font-bold text-xs">
                🏁
              </div>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        destMarkerRef.current = L.marker([destination.lat, destination.lng], { icon: destIcon, zIndexOffset: 950 })
          .addTo(mapInstanceRef.current)
          .bindPopup(
            `<div class="p-1.5 text-xs font-bold text-gray-900">🏁 Destination: ${destination.name}</div>`,
            { closeButton: false }
          );

        // Fit map bounds to show BOTH Origin and Destination simultaneously
        const bounds = L.latLngBounds([
          [userLat, userLng],
          [destination.lat, destination.lng],
        ]);
        mapInstanceRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
      } else {
        // Center smoothly around Current Location
        mapInstanceRef.current.flyTo([userLat, userLng], mapZoom, {
          duration: 1.0,
          easeLinearity: 0.25,
        });
      }
    };

    updateLocationsAndBounds();
  }, [userLat, userLng, userLocationName, destination, mapZoom]);

  // 3. Render Station Markers with Dynamic Compatibility Styling
  useEffect(() => {
    const updateMarkers = async () => {
      if (!mapInstanceRef.current || !markersLayerRef.current) return;
      const L = (await import('leaflet')).default;

      markersLayerRef.current.clearLayers();
      stationMarkersMapRef.current.clear();

      stations.forEach((station) => {
        if (!station.latitude || !station.longitude || isNaN(station.latitude) || isNaN(station.longitude)) {
          return;
        }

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

        const size = isSelected ? 42 : 32;
        const iconHtml = `
          <div class="relative flex items-center justify-center transition-all duration-300 ${isSelected ? 'scale-125 z-50 animate-bounce' : 'hover:scale-115'}" style="width: ${size}px; height: ${size}px;">
            <div class="w-full h-full rounded-2xl flex items-center justify-center border-2 shadow-2xl transition-all" style="background-color: #0D0D14; border-color: ${strokeHex}; box-shadow: ${glowShadow};">
              <svg width="${size * 0.5}" height="${size * 0.5}" viewBox="0 0 24 24" fill="${bgHex}" stroke="${bgHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
            ${
              compatibility.status === 'compatible'
                ? `<div class="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#00FF66] rounded-full border border-black flex items-center justify-center text-[7px] font-black text-black shadow-sm">✓</div>`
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
          zIndexOffset: isSelected ? 500 : 10,
        }).addTo(markersLayerRef.current);

        stationMarkersMapRef.current.set(station.id, marker);

        // Interactive Popup Snippet
        const primaryConn = station.connectors[0];
        const statusBadgeColor =
          compatibility.status === 'compatible'
            ? 'color: #00FF66;'
            : compatibility.status === 'unknown'
            ? 'color: #F59E0B;'
            : 'color: #EF4444;';

        const popupContent = `
          <div style="font-family: sans-serif; padding: 4px; min-width: 200px;">
            <div style="font-size: 13px; font-weight: 800; color: #111; margin-bottom: 2px;">
              ${station.name}
            </div>
            <div style="font-size: 11px; color: #555; margin-bottom: 6px;">
              ⚡ ${station.operator} • <strong>${station.distanceKm} km from origin</strong>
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
      });
    };

    updateMarkers();
  }, [stations, activeVehicle, selectedStationId]);

  // 4. Charger Card Selection -> Smooth Close-Up Focus
  useEffect(() => {
    if (!selectedStationId || !mapInstanceRef.current) return;

    const targetStation = stations.find((s) => s.id === selectedStationId);
    if (
      targetStation &&
      targetStation.latitude &&
      targetStation.longitude &&
      !isNaN(targetStation.latitude) &&
      !isNaN(targetStation.longitude)
    ) {
      mapInstanceRef.current.flyTo([targetStation.latitude, targetStation.longitude], 15, {
        duration: 0.9,
        easeLinearity: 0.25,
      });

      const marker = stationMarkersMapRef.current.get(selectedStationId);
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedStationId, stations]);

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
          className="p-3 rounded-2xl bg-[#0D0D14]/90 backdrop-blur-md border border-white/15 text-white hover:text-[#00FF66] hover:border-[#00FF66] transition-all shadow-xl flex items-center gap-2 text-xs font-semibold active:scale-95"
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
