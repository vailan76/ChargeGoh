'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import {
  MapPin,
  BatteryCharging,
  Compass,
  Sparkles,
  ArrowUpRight,
  Zap,
} from 'lucide-react';

interface DashboardQuickActionsProps {
  onOpenAi?: () => void;
}

export const DashboardQuickActions: React.FC<DashboardQuickActionsProps> = ({ onOpenAi }) => {
  const actions = [
    {
      title: 'Find a Charger',
      subtitle: 'Nearby stations filtered by plug compatibility',
      icon: <Zap className="w-5 h-5 text-[#00FF66]" />,
      badge: 'Filtered',
      href: '/dashboard/chargers',
      accent: 'border-[#00FF66]/30 group-hover:border-[#00FF66]',
    },
    {
      title: 'Check My Range',
      subtitle: 'Calibrate real-world range with drive logs',
      icon: <BatteryCharging className="w-5 h-5 text-cyan-400" />,
      badge: 'Empirical',
      href: '/dashboard/health',
      accent: 'border-cyan-500/30 group-hover:border-cyan-400',
    },
    {
      title: 'Plan a Trip',
      subtitle: 'Highway corridor routes & charging stops',
      icon: <Compass className="w-5 h-5 text-emerald-400" />,
      badge: 'Route AI',
      href: '/trip-planner',
      accent: 'border-emerald-500/30 group-hover:border-emerald-400',
    },
    {
      title: 'Ask ChargeGoh AI',
      subtitle: 'Grounded vehicle specifications & charging physics',
      icon: <Sparkles className="w-5 h-5 text-[#00FF66]" />,
      badge: 'Copilot',
      href: '/dashboard/ai-assistant',
      onClick: onOpenAi,
      accent: 'border-[#00FF66]/30 group-hover:border-[#00FF66]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {actions.map((item, idx) => {
        const content = (
          <div
            className={`p-5 rounded-2xl bg-[#0D0D14] border border-white/10 hover:bg-white/5 transition-all duration-200 flex flex-col justify-between h-full group relative overflow-hidden shadow-lg hover:shadow-[0_0_20px_rgba(0,255,102,0.15)] ${item.accent}`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/5 text-gray-400 border border-white/5">
                    {item.badge}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-gray-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </div>

              <h3 className="text-sm font-bold text-white group-hover:text-[#00FF66] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                {item.subtitle}
              </p>
            </div>
          </div>
        );

        if (item.onClick) {
          return (
            <button
              key={idx}
              type="button"
              onClick={item.onClick}
              className="text-left w-full focus:outline-none"
            >
              {content}
            </button>
          );
        }

        return (
          <Link key={idx} href={item.href} className="block">
            {content}
          </Link>
        );
      })}
    </div>
  );
};
