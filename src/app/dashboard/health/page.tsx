'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import { EVPerformanceRecord } from '@/lib/types';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { AddPerformanceModal } from '@/components/health/AddPerformanceModal';
import { PerformanceTrendChart } from '@/components/health/PerformanceTrendChart';
import { WeeklyCheckInCard } from '@/components/health/WeeklyCheckInCard';
import { CurrentBatteryEstimator } from '@/components/health/CurrentBatteryEstimator';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Car,
  Bike,
  PlusCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Calendar,
  Trash2,
  Edit2,
  Info,
  Sparkles,
  Zap,
  Gauge,
} from 'lucide-react';

import { isTwoWheeler } from '@/lib/services/compatibility-engine';

export default function EVHealthPage() {
  const {
    activeVehicle,
    performanceRecords,
    addPerformanceRecord,
    updatePerformanceRecord,
    deletePerformanceRecord,
    isLoading,
  } = useEV();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<EVPerformanceRecord | null>(null);
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);

  const summary = buildEVHealthSummary(performanceRecords);
  const isBike = isTwoWheeler(activeVehicle);

  const handleOpenAdd = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (record: EVPerformanceRecord) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deletingRecordId) {
      await deletePerformanceRecord(deletingRecordId);
      setDeletingRecordId(null);
    }
  };

  const handleSaveRecord = async (data: any) => {
    if (editingRecord) {
      return await updatePerformanceRecord(editingRecord.id, data);
    } else {
      const created = await addPerformanceRecord(data);
      return Boolean(created);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Active Vehicle Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Your EV Health
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Based on your real-world driving data
          </p>
        </div>

        <Button
          variant="neon"
          size="md"
          onClick={handleOpenAdd}
          leftIcon={<PlusCircle className="w-4 h-4" />}
          className="shrink-0 self-start sm:self-auto"
        >
          + Add Performance Record
        </Button>
      </div>

      {/* Active Vehicle Bar */}
      {activeVehicle ? (
        <div className="p-4 rounded-2xl bg-[#0D0D14] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold shrink-0">
              {isBike ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-[11px]">Active Vehicle Profile:</span>
                <Badge variant="compatible" size="sm">
                  {isBike ? 'Electric 2-Wheeler' : 'Electric Car'}
                </Badge>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-white font-extrabold text-base">
                  {activeVehicle.brand} {activeVehicle.model}
                </span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-300 font-mono">
                  {activeVehicle.batteryCapacityKwh} kWh Pack
                </span>
              </div>
            </div>
          </div>
          <Link
            href="/dashboard/my-ev"
            className="text-xs text-[#00FF66] hover:underline font-semibold self-end sm:self-auto"
          >
            Change Vehicle →
          </Link>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between gap-3">
          <span>No active EV configured. Add your EV to personalize calculations.</span>
          <Link href="/onboarding" className="font-bold underline text-white">
            Add EV
          </Link>
        </div>
      )}

      {/* 2. Main Performance Summary Cards */}
      {performanceRecords.length === 0 ? (
        <Card className="p-8 sm:p-10 bg-[#0D0D14] border-white/10 text-center space-y-4">
          <div className="w-14 h-14 rounded-3xl bg-[#00FF66]/10 border border-[#00FF66]/20 text-[#00FF66] flex items-center justify-center mx-auto text-2xl">
            🔋
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-white">Your EV story starts here.</h3>
            <p className="text-xs text-gray-300 max-w-md mx-auto leading-relaxed">
              Record your real-world drives to build your personal EV performance profile.
            </p>
            <p className="text-[11px] text-gray-400 max-w-sm mx-auto">
              Your estimates become more accurate as you add more records.
            </p>
          </div>
          <Button
            variant="neon"
            size="md"
            onClick={handleOpenAdd}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            + Add Performance Record
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Estimated Real-World Range */}
          <Card className="p-5 bg-[#0D0D14] border-white/10 space-y-1 relative overflow-hidden">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
              Estimated Real-World Range
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#00FF66] font-mono">
              {summary.estimatedRangeKm ? `${summary.estimatedRangeKm} km` : 'Building estimate...'}
            </div>
            <span className="text-[11px] text-gray-400 block pt-1">
              Based on your recent records
            </span>
          </Card>

          {/* Card 2: Recent Battery Usage */}
          <Card className="p-5 bg-[#0D0D14] border-white/10 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
              Recent Battery Usage
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {summary.recentBatteryUsedPercent !== null
                ? `- ${summary.recentBatteryUsedPercent}%`
                : '—'}
            </div>
            <span className="text-[11px] text-gray-400 block pt-1">
              Last recorded trip
            </span>
          </Card>

          {/* Card 3: Distance Travelled */}
          <Card className="p-5 bg-[#0D0D14] border-white/10 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
              Distance Travelled
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {summary.recentDistanceKm !== null ? `${summary.recentDistanceKm} km` : '—'}
            </div>
            <span className="text-[11px] text-gray-400 block pt-1">
              {summary.totalDistanceRecordedKm} km tracked total
            </span>
          </Card>

          {/* Card 4: Performance Trend */}
          <Card className="p-5 bg-[#0D0D14] border-white/10 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
              Performance Trend
            </span>
            <div className="flex items-center gap-2 pt-0.5">
              {summary.trend === 'improving' && (
                <div className="flex items-center gap-1.5 text-[#00FF66] font-bold text-xl font-mono">
                  <TrendingUp className="w-5 h-5" />
                  <span>↑ Improving</span>
                </div>
              )}
              {summary.trend === 'stable' && (
                <div className="flex items-center gap-1.5 text-blue-400 font-bold text-xl font-mono">
                  <Minus className="w-5 h-5" />
                  <span>→ Stable</span>
                </div>
              )}
              {summary.trend === 'decreasing' && (
                <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xl font-mono">
                  <TrendingDown className="w-5 h-5" />
                  <span>↓ Decreasing</span>
                </div>
              )}
              {summary.trend === 'insufficient_data' && (
                <span className="text-gray-400 text-sm font-semibold">
                  Building trend data...
                </span>
              )}
            </div>
            <span className="text-[10px] text-gray-400 block pt-1">
              {summary.trend === 'decreasing'
                ? 'Your recorded range has decreased recently'
                : 'Compared to historical drives'}
            </span>
          </Card>
        </div>
      )}

      {/* 3. Interactive Battery Estimator & Weekly Check-In Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <CurrentBatteryEstimator records={performanceRecords} />
        </div>
        <div className="lg:col-span-6">
          <WeeklyCheckInCard records={performanceRecords} onAddRecord={handleOpenAdd} />
        </div>
      </div>

      {/* 4. Performance Trend Chart */}
      <PerformanceTrendChart records={performanceRecords} />

      {/* 5. Performance Records History List / Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Your Driving Records
            </h2>
            <p className="text-xs text-gray-400">
              Historical driving efficiency and consumption logs
            </p>
          </div>
          <span className="text-xs font-mono text-[#00FF66] font-semibold">
            {performanceRecords.length} Record(s) Logged
          </span>
        </div>

        {performanceRecords.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white/5 border border-white/5 text-center text-xs text-gray-400">
            No driving records found. Click &quot;+ Add Performance Record&quot; to log your first trip.
          </div>
        ) : (
          <div className="space-y-2.5">
            {performanceRecords.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-2xl bg-[#0D0D14] border border-white/10 hover:border-white/20 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/5 text-gray-300 flex items-center justify-center font-bold shrink-0">
                    <Calendar className="w-4 h-4 text-[#00FF66]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-sm">
                        {rec.distanceKm} km
                      </span>
                      <span className="text-gray-500">•</span>
                      <span className="text-[#00FF66] font-mono font-semibold">
                        {rec.batteryUsedPercent}% battery used
                      </span>
                      {rec.isOutlier && (
                        <Badge variant="partial" size="sm">Unusual Reading</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-gray-400 text-[11px] mt-0.5 font-mono">
                      <span>{rec.recordDate}</span>
                      <span>•</span>
                      <span>{rec.distancePerPercent} km / %</span>
                      {rec.drivingConditions && (
                        <>
                          <span>•</span>
                          <span className="text-gray-300 font-sans">{rec.drivingConditions}</span>
                        </>
                      )}
                      {rec.notes && (
                        <>
                          <span>•</span>
                          <span className="italic text-gray-300 font-sans">&quot;{rec.notes}&quot;</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(rec)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
                    title="Edit Record"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingRecordId(rec.id)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 transition-colors"
                    title="Delete Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. Subtle Battery Health Disclaimer */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-2.5 text-[11px] text-gray-400 leading-relaxed">
        <Info className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
        <p>
          ChargeGoh&apos;s battery insights are estimates based on your recorded driving and charging data. They are not a diagnostic measurement of your battery&apos;s actual state of health.
        </p>
      </div>

      {/* Add / Edit Record Modal */}
      <AddPerformanceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmitRecord={handleSaveRecord}
        activeVehicle={activeVehicle}
        initialData={editingRecord}
      />

      {/* Delete Confirmation Modal */}
      {deletingRecordId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="p-6 rounded-2xl bg-[#0D0D14] border border-white/10 max-w-sm w-full space-y-4">
            <h3 className="text-base font-bold text-white">Delete this performance record?</h3>
            <p className="text-xs text-gray-400">
              This will remove this drive from your personal efficiency calculations and performance trends.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeletingRecordId(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleConfirmDelete}
              >
                Delete Record
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
