'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  MapPin,
  Car,
  Activity,
  Compass,
  Navigation,
  History,
  Bot,
  Settings,
  Sparkles,
} from 'lucide-react';

export const DashboardSidebar: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Smart Charging', href: '/dashboard/smart-charging', icon: Compass },
    { label: 'Find Chargers', href: '/dashboard/chargers', icon: MapPin },
    { label: 'Trip Planner', href: '/trip-planner', icon: Navigation },
    { label: 'EV Health', href: '/dashboard/health', icon: Activity },
    { label: 'My EV Garage', href: '/dashboard/my-ev', icon: Car },
    { label: 'Charging History', href: '/dashboard/history', icon: History },
    { label: 'ChargeGoh AI', href: '/dashboard/ai-assistant', icon: Bot },
    { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  const mobileNavItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Smart Charge', href: '/dashboard/smart-charging', icon: Compass },
    { label: 'Chargers', href: '/dashboard/chargers', icon: MapPin },
    { label: 'Trip Planner', href: '/trip-planner', icon: Navigation },
    { label: 'AI Copilot', href: '/dashboard/ai-assistant', icon: Bot },
  ];

  const checkIsActive = (href: string) => {
    if (pathname === href) return true;
    if (href === '/dashboard/smart-charging' && (pathname === '/smart-charging' || pathname === '/dashboard/trips')) return true;
    if (href === '/dashboard/chargers' && pathname === '/find-chargers') return true;
    if (href === '/dashboard/health' && pathname === '/ev-health') return true;
    return false;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-white/10 bg-[#070709] shrink-0 p-4 space-y-6 min-h-[calc(100vh-4rem)]">
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-2 font-bold">
            Platform Navigation
          </span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = checkIsActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200',
                  isActive
                    ? 'bg-[#00FF66]/10 text-[#00FF66] font-bold border border-[#00FF66]/30 shadow-[0_0_15px_rgba(0,255,102,0.1)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-[#00FF66]' : 'text-gray-400')} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Real-World Estimates Info Box */}
        <div className="mt-auto p-4 rounded-2xl bg-[#0D0D12] border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-400">Personal Health</span>
            <span className="px-2 py-0.5 rounded-full bg-[#00FF66]/15 text-[#00FF66] font-mono text-[10px] font-bold">
              Active
            </span>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Record your drives in EV Health to calibrate real-world range.
          </p>
        </div>
      </aside>

      {/* Mobile Navigation Bottom Bar with Safe-Area Inset Support */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0E]/95 backdrop-blur-xl border-t border-white/10 px-2 py-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center justify-around">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = checkIsActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 rounded-xl text-[10px] font-medium transition-all',
                isActive
                  ? 'text-[#00FF66] font-bold bg-[#00FF66]/10 border border-[#00FF66]/25 shadow-[0_0_12px_rgba(0,255,102,0.15)]'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Icon className={cn('w-4 h-4 sm:w-5 sm:h-5', isActive ? 'text-[#00FF66]' : 'text-gray-400')} />
              <span className="tracking-tight mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
