'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEV } from '@/lib/context/ev-context';
import { getUserDisplayName } from '@/lib/types';
import {
  Zap,
  Bell,
  ChevronDown,
  Car,
  Plus,
  LogOut,
  User,
  Check,
  Activity,
  Sparkles,
  Compass,
  CheckCheck,
} from 'lucide-react';
import { Button } from '../ui/Button';

export const DashboardHeader: React.FC = () => {
  const router = useRouter();
  const { user, vehicles, activeVehicle, setActiveVehicleId, logout } = useEV();
  const [garageOpen, setGarageOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  const garageRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (garageRef.current && !garageRef.current.contains(event.target as Node)) {
        setGarageOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setGarageOpen(false);
        setUserMenuOpen(false);
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const displayName = getUserDisplayName(user, 'Driver');
  const vehicleName = activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'your EV';

  const notifications = [
    {
      id: 'notif_1',
      icon: Activity,
      iconColor: 'text-[#00FF66]',
      iconBg: 'bg-[#00FF66]/10',
      title: 'EV Health Calibration',
      description: `Log your weekly drive distance to refine the empirical range prediction for ${vehicleName}.`,
      time: 'Just now',
      href: '/dashboard/health',
    },
    {
      id: 'notif_2',
      icon: Zap,
      iconColor: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10',
      title: 'Smart BMS Curve Active',
      description: `Optimal fast-charging curves configured for ${activeVehicle?.connectorType || 'CCS2'} ports up to ${activeVehicle?.maxDcKw || 50} kW.`,
      time: '2h ago',
      href: '/dashboard/smart-charging',
    },
    {
      id: 'notif_3',
      icon: Sparkles,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10',
      title: 'ChargeGoh AI Synchronized',
      description: 'Your grounded copilot is ready to answer questions about battery preservation and road trips.',
      time: '1d ago',
      href: '/dashboard/ai-assistant',
    },
  ];

  return (
    <header className="h-16 border-b border-white/10 bg-[#070709]/90 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Brand & Active Garage Selector */}
      <div className="flex items-center gap-4 sm:gap-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#00FF66] text-[#070709] flex items-center justify-center font-bold shadow-[0_0_15px_rgba(0,255,102,0.3)]">
            <Zap className="w-5 h-5 fill-current stroke-[2.5]" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white hidden sm:inline">
            Charge<span className="text-[#00FF66]">Goh</span>
          </span>
        </Link>

        {/* Active EV Switcher Pill */}
        <div className="relative" ref={garageRef}>
          <button
            type="button"
            onClick={() => {
              setGarageOpen(!garageOpen);
              setUserMenuOpen(false);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all text-xs"
          >
            <div className="w-5 h-5 rounded-lg bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center">
              <Car className="w-3.5 h-3.5" />
            </div>
            <span className="text-white font-medium max-w-[120px] sm:max-w-[160px] truncate">
              {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'Select EV'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                garageOpen ? 'rotate-180 text-[#00FF66]' : ''
              }`}
            />
          </button>

          {/* Garage Dropdown */}
          {garageOpen && (
            <div className="absolute left-0 mt-2 w-[calc(100vw-2rem)] sm:w-72 max-w-xs rounded-2xl bg-[#0F0F14] border border-white/15 shadow-2xl p-2 z-50 animate-in fade-in duration-150">
              <div className="px-3 py-2 border-b border-white/10">
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                  Your Garage ({vehicles.length})
                </span>
              </div>
              <div className="max-h-60 overflow-y-auto py-1 space-y-1">
                {vehicles.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setActiveVehicleId(v.id);
                      setGarageOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors ${
                      v.id === activeVehicle?.id
                        ? 'bg-[#00FF66]/10 text-[#00FF66] font-semibold'
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{v.brand} {v.model}</span>
                      <span className="text-[10px] text-gray-400">{v.connectorType} • {v.batteryCapacityKwh} kWh</span>
                    </div>
                    {v.id === activeVehicle?.id && <Check className="w-4 h-4 text-[#00FF66]" />}
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setGarageOpen(false);
                    router.push('/onboarding');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#00FF66] hover:bg-[#00FF66]/10 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Another EV to Garage</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-3">
        {/* Notifications Icon & Interactive Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setUserMenuOpen(false);
              setGarageOpen(false);
            }}
            className={`p-2 rounded-xl transition-colors relative ${
              notificationsOpen
                ? 'bg-white/10 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {hasUnread && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00FF66] shadow-[0_0_8px_#00FF66]" />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-sm rounded-2xl bg-[#0F0F14] border border-white/15 shadow-2xl z-50 animate-in fade-in duration-150 overflow-hidden">
              <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#00FF66]" />
                  <span className="text-xs font-bold text-white">Notifications & Alerts</span>
                </div>
                {hasUnread && (
                  <button
                    type="button"
                    onClick={() => setHasUnread(false)}
                    className="text-[10px] font-mono text-gray-400 hover:text-[#00FF66] flex items-center gap-1 transition-colors"
                  >
                    <CheckCheck className="w-3 h-3" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
                {notifications.map((n) => {
                  const IconComponent = n.icon;
                  return (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => {
                        setNotificationsOpen(false);
                        setHasUnread(false);
                      }}
                      className="p-3.5 flex items-start gap-3 hover:bg-white/5 transition-colors block group"
                    >
                      <div className={`p-2 rounded-xl ${n.iconBg} ${n.iconColor} shrink-0 mt-0.5`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="flex-1 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-white group-hover:text-[#00FF66] transition-colors">
                            {n.title}
                          </h4>
                          <span className="text-[9px] font-mono text-gray-500">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed">
                          {n.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="p-2.5 border-t border-white/10 bg-white/[0.02] text-center">
                <Link
                  href="/dashboard/health"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-[11px] font-mono text-[#00FF66] hover:underline"
                >
                  View full telemetry in EV Health →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setNotificationsOpen(false);
              setGarageOpen(false);
            }}
            className={`flex items-center gap-2 p-1.5 rounded-xl transition-colors ${
              userMenuOpen ? 'bg-white/10' : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#00FF66]/20 to-cyan-500/20 border border-[#00FF66]/40 flex items-center justify-center text-xs font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-medium text-white hidden md:inline">{displayName}</span>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0F0F14] border border-white/15 shadow-2xl p-2 z-50 animate-in fade-in duration-150">
              <div className="px-3 py-2 border-b border-white/10">
                <span className="block text-xs font-bold text-white">{displayName}</span>
                <span className="block text-[10px] text-gray-400 truncate">{user?.email || 'driver@chargegoh.app'}</span>
              </div>
              <div className="py-1">
                <Link
                  href="/dashboard/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  <User className="w-4 h-4" />
                  <span>Profile Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
