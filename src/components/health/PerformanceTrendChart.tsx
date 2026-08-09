'use client';

import React from 'react';
import { EVPerformanceRecord } from '@/lib/types';
import { Card } from '../ui/Card';
import { TrendingUp, BarChart3, AlertCircle } from 'lucide-react';

interface PerformanceTrendChartProps {
  records: EVPerformanceRecord[];
}

export const PerformanceTrendChart: React.FC<PerformanceTrendChartProps> = ({ records }) => {
  const validRecords = records.filter((r) => !r.isOutlier);

  if (validRecords.length < 2) {
    return (
      <Card className="p-6 bg-[#0D0D14] border-white/10 text-center space-y-2">
        <div className="w-10 h-10 rounded-2xl bg-white/5 text-gray-400 flex items-center justify-center mx-auto">
          <BarChart3 className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-bold text-white">Performance Trend</h4>
        <p className="text-xs text-gray-400 max-w-xs mx-auto">
          Add another drive to see your performance trend.
        </p>
      </Card>
    );
  }

  // Sort chronologically ascending for the chart
  const chronoSorted = [...validRecords].sort(
    (a, b) => new Date(a.recordDate).getTime() - new Date(b.recordDate).getTime()
  ).slice(-8); // Show up to last 8 records

  const efficiencies = chronoSorted.map((r) => r.distancePerPercent);
  const minEff = Math.max(0, Math.min(...efficiencies) * 0.8);
  const maxEff = Math.max(...efficiencies) * 1.2;
  const range = maxEff - minEff || 1;

  const width = 500;
  const height = 180;
  const paddingX = 40;
  const paddingY = 25;

  const points = chronoSorted.map((r, i) => {
    const x = paddingX + (i / (chronoSorted.length - 1)) * (width - paddingX * 2);
    const y = height - paddingY - ((r.distancePerPercent - minEff) / range) * (height - paddingY * 2);
    return { x, y, eff: r.distancePerPercent, date: r.recordDate, dist: r.distanceKm };
  });

  const pathString = points.reduce(
    (acc, pt, idx) => (idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
    ''
  );

  return (
    <Card className="p-5 bg-[#0D0D14] border-white/10 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-white">
          <TrendingUp className="w-4 h-4 text-[#00FF66]" />
          <span>Real-World Efficiency Trend (km / %)</span>
        </div>
        <span className="text-[11px] font-mono text-[#00FF66]">
          Last {chronoSorted.length} Drives
        </span>
      </div>

      {/* SVG Responsive Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-44 sm:h-48 text-xs font-mono"
        >
          {/* Subtle Grid lines */}
          <line
            x1={paddingX}
            y1={paddingY}
            x2={width - paddingX}
            y2={paddingY}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="4 4"
          />
          <line
            x1={paddingX}
            y1={height / 2}
            x2={width - paddingX}
            y2={height / 2}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="4 4"
          />
          <line
            x1={paddingX}
            y1={height - paddingY}
            x2={width - paddingX}
            y2={height - paddingY}
            stroke="rgba(255,255,255,0.1)"
          />

          {/* Area fill */}
          <path
            d={`${pathString} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`}
            fill="url(#greenGradient)"
            opacity="0.25"
          />

          {/* Line stroke */}
          <path
            d={pathString}
            fill="none"
            stroke="#00FF66"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Gradient Definition */}
          <defs>
            <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00FF66" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#00FF66" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Data Points and Value Labels */}
          {points.map((pt, i) => (
            <g key={i}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="5"
                fill="#070709"
                stroke="#00FF66"
                strokeWidth="2.5"
              />
              <text
                x={pt.x}
                y={pt.y - 10}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="bold"
              >
                {pt.eff}
              </text>
              <text
                x={pt.x}
                y={height - 8}
                textAnchor="middle"
                fill="#888888"
                fontSize="9"
              >
                {pt.date.slice(5)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="text-[10px] text-gray-400 text-center">
        * Higher is better: represents kilometers travelled for every 1% battery consumed.
      </p>
    </Card>
  );
};
