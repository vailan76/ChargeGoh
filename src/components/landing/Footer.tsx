'use client';

import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#050507] text-gray-400 text-xs py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#00FF66] text-[#070709] flex items-center justify-center font-bold">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="text-base font-bold text-white tracking-tight">
                Charge<span className="text-[#00FF66]">Goh</span>
              </span>
            </Link>
            <p className="text-gray-400 leading-relaxed text-xs">
              The AI-powered EV companion platform that helps drivers manage vehicles, find compatible chargers, and plan trip charging.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Product</h4>
            <ul className="space-y-2">
              <li><Link href="#features" className="hover:text-[#00FF66]">EV Garage</Link></li>
              <li><Link href="#compatibility" className="hover:text-[#00FF66]">Smart Compatibility</Link></li>
              <li><Link href="#how-it-works" className="hover:text-[#00FF66]">Trip Planner</Link></li>
              <li><Link href="#how-it-works" className="hover:text-[#00FF66]">EV Health Analytics</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Resources</h4>
            <ul className="space-y-2">
              <li><span className="text-gray-500">Connector Guide (CCS2/Type 2)</span></li>
              <li><span className="text-gray-500">Charging Speed Calculator</span></li>
              <li><span className="text-gray-500">Supported EV Brands</span></li>
              <li><span className="text-gray-500">Open Charge Map Specs</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Legal & Security</h4>
            <ul className="space-y-2">
              <li><span className="text-gray-500">Privacy Policy</span></li>
              <li><span className="text-gray-500">Terms of Service</span></li>
              <li><span className="text-gray-500">Data Security</span></li>
              <li><span className="text-gray-500">Contact Support</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} ChargeGoh Platform. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Privacy</span>
            <span>•</span>
            <span>Terms</span>
            <span>•</span>
            <span>Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
