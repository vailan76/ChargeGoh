import React from 'react';
import { ConnectorType } from '@/lib/types';

interface ConnectorVisualProps {
  type: ConnectorType;
  isSelected?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ConnectorVisual: React.FC<ConnectorVisualProps> = ({
  type,
  isSelected = false,
  className = '',
  size = 'md',
}) => {
  const sizeMap = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
  };

  const activeColor = isSelected ? '#00FF66' : '#9CA3AF';
  const glowFilter = isSelected ? 'drop-shadow(0 0 8px rgba(0, 255, 102, 0.5))' : 'none';

  return (
    <div
      className={`relative flex items-center justify-center p-3 rounded-2xl bg-[#08080C] border ${
        isSelected ? 'border-[#00FF66]/50 bg-[#00FF66]/5' : 'border-white/10'
      } transition-all duration-300 ${sizeMap[size]} ${className}`}
      style={{ filter: glowFilter }}
    >
      {type === 'CCS2' && (
        // Combined Charging System 2 (Type 2 upper circle + 2 DC fast pins below)
        <svg viewBox="0 0 100 120" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Main Housing Outline */}
          <path
            d="M 25 15 C 25 8, 75 8, 75 15 L 75 60 C 75 65, 82 70, 82 78 L 82 105 C 82 112, 18 112, 18 105 L 18 78 C 18 70, 25 65, 25 60 Z"
            stroke={activeColor}
            strokeWidth="3"
            fill={isSelected ? '#00FF6610' : '#14141E'}
          />
          {/* Upper Type 2 AC Circular Port */}
          <circle cx="50" cy="40" r="24" stroke={activeColor} strokeWidth="2.5" fill="#0A0A0F" />
          {/* 7 AC Control & Power Pins */}
          <circle cx="50" cy="24" r="3" fill={activeColor} />
          <circle cx="36" cy="32" r="3" fill={activeColor} />
          <circle cx="64" cy="32" r="3" fill={activeColor} />
          <circle cx="36" cy="48" r="3" fill={activeColor} />
          <circle cx="64" cy="48" r="3" fill={activeColor} />
          <circle cx="43" cy="54" r="2.5" fill={activeColor} />
          <circle cx="57" cy="54" r="2.5" fill={activeColor} />

          {/* Lower DC Fast Charging Housing */}
          <rect x="25" y="74" width="50" height="32" rx="10" stroke={activeColor} strokeWidth="2.5" fill="#0A0A0F" />
          {/* 2 Large High-Voltage DC Pins (DC+ and DC-) */}
          <circle cx="38" cy="90" r="7" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="62" cy="90" r="7" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="38" cy="90" r="2.5" fill="#070709" />
          <circle cx="62" cy="90" r="2.5" fill="#070709" />
        </svg>
      )}

      {type === 'Type 2' && (
        // Mennekes Type 2 (Standard European/Indian circular 7-pin socket)
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Outer Ergonomic Plug Flange */}
          <circle cx="50" cy="50" r="42" stroke={activeColor} strokeWidth="3" fill={isSelected ? '#00FF6610' : '#14141E'} />
          {/* Top Keyway/Locking Notch */}
          <rect x="44" y="8" width="12" height="7" rx="2" fill={activeColor} />
          {/* Inner Socket Basin */}
          <circle cx="50" cy="50" r="33" stroke={activeColor} strokeWidth="2" fill="#0A0A0F" />
          {/* 7 Precision Pins (Earth, Neutral, L1, L2, L3, PP, CP) */}
          <circle cx="50" cy="30" r="4" stroke={activeColor} strokeWidth="1.5" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="32" cy="40" r="4" stroke={activeColor} strokeWidth="1.5" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="68" cy="40" r="4" stroke={activeColor} strokeWidth="1.5" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="32" cy="60" r="4" stroke={activeColor} strokeWidth="1.5" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="68" cy="60" r="4" stroke={activeColor} strokeWidth="1.5" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="42" cy="70" r="3" fill={activeColor} />
          <circle cx="58" cy="70" r="3" fill={activeColor} />
        </svg>
      )}

      {type === 'NACS' && (
        // North American Charging Standard / Tesla Plug (Sleek, compact oval geometry)
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Sleek Ergonomic Oval Body */}
          <rect
            x="20"
            y="15"
            width="60"
            height="70"
            rx="24"
            stroke={activeColor}
            strokeWidth="3"
            fill={isSelected ? '#00FF6610' : '#14141E'}
          />
          {/* Inner Channel */}
          <rect x="27" y="22" width="46" height="56" rx="18" stroke={activeColor} strokeWidth="1.5" fill="#0A0A0F" />
          {/* Top Ground Pin */}
          <circle cx="50" cy="34" r="4.5" stroke={activeColor} strokeWidth="2" fill={activeColor} />
          {/* 2 Dual-Use Power Pins (DC+ / L1 and DC- / L2) */}
          <circle cx="38" cy="56" r="6.5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="62" cy="56" r="6.5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="38" cy="56" r="2" fill="#070709" />
          <circle cx="62" cy="56" r="2" fill="#070709" />
          {/* 2 Lower Signal Pins (CP and PP) */}
          <circle cx="44" cy="70" r="2.5" fill={activeColor} />
          <circle cx="56" cy="70" r="2.5" fill={activeColor} />
        </svg>
      )}

      {type === 'CHAdeMO' && (
        // CHAdeMO DC Fast (Large Japanese round 10-pin port with safety guide slots)
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Heavy-Duty Outer Flange with Guide Notches */}
          <circle cx="50" cy="50" r="44" stroke={activeColor} strokeWidth="3" fill={isSelected ? '#00FF6610' : '#14141E'} />
          <rect x="10" y="47" width="8" height="6" fill={activeColor} />
          <rect x="82" y="47" width="8" height="6" fill={activeColor} />
          {/* Inner Recessed Faceplate */}
          <circle cx="50" cy="50" r="35" stroke={activeColor} strokeWidth="2" fill="#0A0A0F" />
          {/* 2 Main DC Power Pins */}
          <circle cx="34" cy="50" r="7.5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="66" cy="50" r="7.5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="34" cy="50" r="3" fill="#070709" />
          <circle cx="66" cy="50" r="3" fill="#070709" />
          {/* 8 Control & CAN Bus Communication Pins */}
          <circle cx="50" cy="28" r="2.5" fill={activeColor} />
          <circle cx="50" cy="38" r="2.5" fill={activeColor} />
          <circle cx="50" cy="62" r="2.5" fill={activeColor} />
          <circle cx="50" cy="72" r="2.5" fill={activeColor} />
          <circle cx="41" cy="33" r="2.5" fill={activeColor} />
          <circle cx="59" cy="33" r="2.5" fill={activeColor} />
          <circle cx="41" cy="67" r="2.5" fill={activeColor} />
          <circle cx="59" cy="67" r="2.5" fill={activeColor} />
        </svg>
      )}

      {type === 'GB/T' && (
        // GB/T Chinese National Standard Socket
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Chamfered Octagonal Outer Housing */}
          <polygon
            points="32,10 68,10 90,32 90,68 68,90 32,90 10,68 10,32"
            stroke={activeColor}
            strokeWidth="3"
            fill={isSelected ? '#00FF6610' : '#14141E'}
          />
          {/* Inner Circular Well */}
          <circle cx="50" cy="50" r="32" stroke={activeColor} strokeWidth="2" fill="#0A0A0F" />
          {/* Power & Ground Pin Layout */}
          <circle cx="35" cy="38" r="5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="65" cy="38" r="5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="50" cy="50" r="4" fill={activeColor} />
          <circle cx="35" cy="62" r="5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="65" cy="62" r="5" stroke={activeColor} strokeWidth="2" fill={isSelected ? '#00FF66' : '#262630'} />
          <circle cx="42" cy="74" r="2.5" fill={activeColor} />
          <circle cx="58" cy="74" r="2.5" fill={activeColor} />
        </svg>
      )}
    </div>
  );
};
