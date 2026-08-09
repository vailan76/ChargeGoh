'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useEV } from '@/lib/context/ev-context';
import { getUserDisplayName } from '@/lib/types';
import {
  Settings,
  User,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Trash2,
  Download,
  AlertTriangle,
  Sparkles,
  Loader2,
} from 'lucide-react';

export default function SettingsPage() {
  const {
    user,
    updateProfile,
    personalizedInsightsEnabled,
    setPersonalizedInsightsEnabled,
    clearPerformanceRecords,
    clearSavedTrips,
    clearFavorites,
    exportUserData,
    performanceRecords,
    favoriteChargers,
  } = useEV();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // Keep local form input in sync when user data loads or changes
  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setErrorMsg('Please enter a valid display name.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    const res = await updateProfile(cleanName);
    setIsSaving(false);

    if (res.success) {
      setSaved(true);
      setActionSuccessMsg(`Profile name updated to "${cleanName}"!`);
      setTimeout(() => {
        setSaved(false);
        setActionSuccessMsg('');
      }, 3000);
    } else {
      setErrorMsg(res.error || 'Failed to save profile name. Please try again.');
    }
  };

  const handleExportData = () => {
    const jsonStr = exportUserData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chargegoh_my_ev_data_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setActionSuccessMsg('Data exported successfully!');
    setTimeout(() => setActionSuccessMsg(''), 3000);
  };

  const handleClearRecords = async () => {
    if (window.confirm('Are you sure you want to delete all recorded EV drive logs? This cannot be undone.')) {
      await clearPerformanceRecords();
      setActionSuccessMsg('All driving performance records cleared.');
      setTimeout(() => setActionSuccessMsg(''), 3000);
    }
  };

  const handleClearTrips = async () => {
    if (window.confirm('Are you sure you want to clear all saved trips?')) {
      await clearSavedTrips();
      setActionSuccessMsg('Saved trips cleared.');
      setTimeout(() => setActionSuccessMsg(''), 3000);
    }
  };

  const handleClearFavs = async () => {
    if (window.confirm('Are you sure you want to clear your favorite chargers?')) {
      await clearFavorites();
      setActionSuccessMsg('Favorite chargers cleared.');
      setTimeout(() => setActionSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Account & App Settings</h1>
          <p className="text-xs text-gray-400 mt-0.5">Manage your profile, personalized intelligence, and privacy controls</p>
        </div>
        <Badge variant="neon">ChargeGoh Active</Badge>
      </div>

      {actionSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/30 text-xs text-[#00FF66] flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2 animate-in fade-in">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Profile Settings */}
      <Card className="p-6 bg-[#0D0D12] border-white/10">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-[#00FF66]" />
          Personal Profile
        </h3>

        {saved && (
          <div className="mb-4 p-3 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/30 text-xs text-[#00FF66] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile name saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Input
              label="Full Name / Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vailan D'Souza"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              This name will be displayed in your Dashboard greeting, sidebar, and ChargeGoh AI copilot.
            </p>
          </div>

          <div>
            <Input
              label="Email Address"
              type="email"
              value={email}
              disabled
              className="opacity-70 cursor-not-allowed"
            />
            <p className="text-[11px] text-gray-500 mt-1">
              Linked account email address managed through authentication.
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button
              variant="neon"
              size="md"
              type="submit"
              disabled={isSaving}
              leftIcon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : undefined}
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </Card>

      {/* 2. Intelligence & Personalization Toggle */}
      <Card className="p-6 bg-[#0D0D12] border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00FF66]/10 text-[#00FF66]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Personalized EV Intelligence</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Enable empirical range calibration, confidence scoring, and smart recommendations from your drive logs.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={personalizedInsightsEnabled}
              onChange={(e) => setPersonalizedInsightsEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00FF66]" />
          </label>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed p-3 rounded-xl bg-white/5 border border-white/5">
          {personalizedInsightsEnabled
            ? '✓ Active: ChargeGoh will personalize range predictions and station recommendations based on your verified performance logs.'
            : '✕ Disabled: Standard factory vehicle specifications will be used for all range estimations without historical profiling.'}
        </p>
      </Card>

      {/* 3. Data & Privacy Controls */}
      <Card className="p-6 bg-[#0D0D12] border-white/10 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Data & Privacy Management</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Export your private EV data or selectively clear recorded telemetry.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Button
            variant="outline"
            size="md"
            onClick={handleExportData}
            leftIcon={<Download className="w-4 h-4 text-cyan-400" />}
            className="justify-start text-xs border-cyan-500/30 hover:border-cyan-400"
          >
            Export EV Data (JSON)
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={handleClearFavs}
            leftIcon={<Trash2 className="w-4 h-4 text-amber-400" />}
            className="justify-start text-xs border-amber-500/30 hover:border-amber-400"
          >
            Clear Favorite Chargers ({favoriteChargers.length})
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={handleClearRecords}
            leftIcon={<Trash2 className="w-4 h-4 text-red-400" />}
            className="justify-start text-xs border-red-500/30 hover:border-red-400"
          >
            Delete Drive Logs ({performanceRecords.length})
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={handleClearTrips}
            leftIcon={<Trash2 className="w-4 h-4 text-red-400" />}
            className="justify-start text-xs border-red-500/30 hover:border-red-400"
          >
            Clear Saved Trips
          </Button>
        </div>
      </Card>
    </div>
  );
}
