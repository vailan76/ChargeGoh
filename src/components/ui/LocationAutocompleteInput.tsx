'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  searchLocationSuggestions,
  LocationSuggestion,
} from '@/lib/services/charging-station-service';
import { MapPin, Navigation, Building, Plane, Bus, Compass, Loader2 } from 'lucide-react';

export interface SelectedLocationData {
  name: string;
  lat: number;
  lng: number;
  displayName: string;
}

interface LocationAutocompleteInputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onSelectLocation: (location: SelectedLocationData) => void;
  onSubmit?: () => void;
  icon?: React.ReactNode;
  actionButton?: React.ReactNode;
  autoFocus?: boolean;
  className?: string;
  id?: string;
}

export const LocationAutocompleteInput: React.FC<LocationAutocompleteInputProps> = ({
  label,
  placeholder = 'Search city, landmark, or address...',
  value,
  onChange,
  onSelectLocation,
  onSubmit,
  icon,
  actionButton,
  autoFocus = false,
  className = '',
  id,
}) => {
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const activeQueryRef = useRef<string>('');

  // 1. Fetch suggestions with 350ms debounce and stale-request protection
  useEffect(() => {
    const query = value.trim();

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (query.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    activeQueryRef.current = query;

    debounceTimerRef.current = setTimeout(async () => {
      const results = await searchLocationSuggestions(query, 5);

      // Stale-request guard: only apply if this is still the active query
      if (activeQueryRef.current === query) {
        setSuggestions(results);
        setIsOpen(results.length > 0);
        setIsLoading(false);
        setHighlightedIndex(-1);
      }
    }, 350);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [value]);

  // 2. Click outside listener to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 3. Selection handler
  const handleSelect = useCallback(
    (item: LocationSuggestion) => {
      onChange(item.primaryText);
      onSelectLocation({
        name: item.primaryText,
        lat: item.lat,
        lng: item.lng,
        displayName: item.displayName,
      });
      setIsOpen(false);
      setSuggestions([]);
    },
    [onChange, onSelectLocation]
  );

  // 4. Keyboard navigation: ArrowUp, ArrowDown, Enter, Escape
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen && suggestions.length > 0) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (isOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
        e.preventDefault();
        handleSelect(suggestions[highlightedIndex]);
      } else if (onSubmit) {
        e.preventDefault();
        setIsOpen(false);
        onSubmit();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Helper for contextual icon based on location type
  const renderPlaceIcon = (type?: string) => {
    const t = (type || '').toLowerCase();
    if (t.includes('airport') || t.includes('aerodrome')) {
      return <Plane className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    }
    if (t.includes('bus') || t.includes('station') || t.includes('railway')) {
      return <Bus className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    }
    if (t.includes('hotel') || t.includes('mall') || t.includes('building') || t.includes('commercial')) {
      return <Building className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    return <MapPin className="w-3.5 h-3.5 text-[#00FF66] shrink-0" />;
  };

  return (
    <div ref={containerRef} className="relative w-full space-y-1.5">
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">
            {label}
          </label>
          {actionButton}
        </div>
      )}

      <div className="relative">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          className={`w-full bg-[#12121A] border border-white/15 focus:border-[#00FF66] rounded-2xl pl-10 pr-10 py-3 text-xs text-white placeholder-gray-500 focus:outline-none transition-colors ${className}`}
        />

        {/* Leading Icon */}
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
          {icon || <MapPin className="w-4 h-4 text-[#00FF66]" />}
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#00FF66]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          </div>
        )}
      </div>

      {/* Google Maps Style Autocomplete Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 rounded-2xl bg-[#0D0D14]/98 backdrop-blur-xl border border-white/20 shadow-[0_15px_35px_rgba(0,0,0,0.8)] p-1.5 z-50 max-h-60 overflow-y-auto no-scrollbar space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={`${item.lat}-${item.lng}-${idx}`}
                type="button"
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(item)}
                className={`w-full p-2.5 rounded-xl text-left transition-all flex items-start gap-2.5 min-h-[44px] ${
                  isHighlighted
                    ? 'bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/25 shadow-[0_0_12px_rgba(0,255,102,0.1)]'
                    : 'text-gray-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="mt-0.5">{renderPlaceIcon(item.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-white truncate">{item.primaryText}</div>
                  {item.secondaryText && (
                    <div className="text-[10px] text-gray-400 font-mono truncate leading-tight mt-0.5">
                      {item.secondaryText}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
