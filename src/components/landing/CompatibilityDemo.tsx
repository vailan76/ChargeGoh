'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge, CompatibilityBadge } from '../ui/Badge';
import { ShieldCheck, Zap, XCircle, CheckCircle2, Car } from 'lucide-react';

export const CompatibilityDemo: React.FC = () => {
  return (
    <section id="compatibility" className="py-24 bg-[#0A0A0E] border-b border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono text-[#00FF66] tracking-widest uppercase">The ChargeGoh Advantage</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Don&apos;t search for a charger.{' '}
            <span className="text-[#00FF66]">Search for the right charger.</span>
          </h2>
          <p className="text-gray-400 text-sm">
            ChargeGoh automatically matches station plugs and charging speeds to your vehicle profile so you never waste time at incompatible stations.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Active Vehicle Specs Card */}
          <div className="md:col-span-5 bg-[#121218] border border-white/15 rounded-3xl p-6 relative">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Example Active Profile</span>
                <h3 className="text-lg font-bold text-white">Tata Nexon EV Max</h3>
              </div>
            </div>

            <div className="space-y-3 text-xs pt-3 border-t border-white/10">
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Battery Capacity:</span>
                <span className="text-white font-semibold">40.5 kWh</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Connector Port:</span>
                <span className="text-[#00FF66] font-bold">CCS2</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Max AC Speed:</span>
                <span className="text-white font-semibold">7.2 kW</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Max DC Fast Speed:</span>
                <span className="text-white font-semibold">60 kW DC</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Claimed Range:</span>
                <span className="text-white font-semibold">453 km</span>
              </div>
            </div>

            <div className="mt-5 p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-gray-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0" />
              <span>ChargeGoh automatically filters all station searches against these specs.</span>
            </div>
          </div>

          {/* Comparison Cards: Compatible vs Incompatible */}
          <div className="md:col-span-7 space-y-4">
            {/* Compatible Example */}
            <div className="bg-[#121218] border border-[#00FF66]/40 rounded-2xl p-5 shadow-[0_0_25px_rgba(0,255,102,0.15)] relative">
              <div className="flex items-center justify-between mb-2">
                <CompatibilityBadge status="COMPATIBLE" />
                <span className="text-xs font-mono text-[#00FF66] font-semibold">⚡ Max Speed Supported</span>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-base font-bold text-white">Tata Power EZ Charge - Highway Hub</h4>
                  <p className="text-xs text-gray-400 mt-0.5">Plug: CCS2 • 60 kW DC Fast • Tariff: ₹18/kWh</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-[#00FF66]/10 text-gray-200">
                  <span className="text-[10px] text-gray-400 block">Est. Time (20% → 80%):</span>
                  <span className="text-[#00FF66] font-bold">38 Minutes</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5 text-gray-200">
                  <span className="text-[10px] text-gray-400 block">Est. Charge Cost:</span>
                  <span className="text-white font-bold">₹486</span>
                </div>
              </div>
            </div>

            {/* Incompatible Example */}
            <div className="bg-[#121218] border border-red-500/30 rounded-2xl p-5 opacity-75 relative">
              <div className="flex items-center justify-between mb-2">
                <CompatibilityBadge status="INCOMPATIBLE" />
                <span className="text-xs font-mono text-red-400">Hidden by Default</span>
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-300">Station Direct - Japanese Fast Plug</h4>
                <p className="text-xs text-red-400 mt-0.5">Plug: CHAdeMO (Japanese standard) • 50 kW DC</p>
              </div>
              <div className="mt-3 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2">
                <XCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>Incompatible plug shape. Your Tata Nexon EV uses a CCS2 port.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
