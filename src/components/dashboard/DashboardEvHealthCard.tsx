'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EVHealthSummary } from '@/lib/types';
import {
  Activity,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';

interface DashboardEvHealthCardProps {
  healthSummary: EVHealthSummary;
}

export const DashboardEvHealthCard: React.FC<DashboardEvHealthCardProps> = ({
  healthSummary,
}) => {
  const getTrendBadge = (trend: string) => {
    switch (trend) {
      case 'improving':
        return { label: '📈 Improving', variant: 'compatible' as const };
      case 'decreasing':
        return { label: '📉 High Consumption', variant: 'partial' as const };
      case 'stable':
        return { label: '📊 Stable', variant: 'neon' as const };
      default:
        return { label: '⚙️ Building Estimate', variant: 'neutral' as const };
    }
  };

  const trend = getTrendBadge(healthSummary.trend);

  return (
    <Card className="p-6 bg-[#0D0D14] border-white/15 relative flex flex-col justify-between space-y-5">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">
                TELEMETRY & EFFICIENCY
              </span>
              <h3 className="text-base font-bold text-white">EV Performance Summary</h3>
            </div>
          </div>
          <Badge variant={trend.variant} size="sm">
            {trend.label}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#12121A] border border-white/10 text-xs">
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase block">Efficiency</span>
            <span className="text-lg font-bold text-white font-mono">
              {healthSummary.avgDistancePerPercent ? `${healthSummary.avgDistancePerPercent} km/%` : '--'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase block">Drive Logs</span>
            <span className="text-lg font-bold text-[#00FF66] font-mono">
              {healthSummary.totalRecordsCount} <span className="text-xs font-normal text-gray-400">trips</span>
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase block">Distance</span>
            <span className="text-lg font-bold text-cyan-400 font-mono">
              {healthSummary.totalDistanceRecordedKm} <span className="text-xs font-normal text-gray-400">km</span>
            </span>
          </div>
        </div>

        <p className="text-[11px] text-gray-400 mt-3 leading-relaxed">
          Confidence score: <strong className="text-white font-mono">{healthSummary.confidenceScore}</strong>. This metric represents real-world consumption behavior across your recorded trips, not physical battery cell degradation.
        </p>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <span className="text-[11px] text-gray-400 font-mono">
          Driving Consumption Model
        </span>
        <Link href="/dashboard/health">
          <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
            View EV Health
          </Button>
        </Link>
      </div>
    </Card>
  );
};
