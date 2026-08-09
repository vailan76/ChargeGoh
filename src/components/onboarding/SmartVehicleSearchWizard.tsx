'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useEV } from '@/lib/context/ev-context';
import { VehicleCategory, ConnectorType } from '@/lib/types';
import {
  NormalizedVehicleSpec,
  VehicleSearchResult,
  SpecificationConfidence,
} from '@/lib/types/vehicle-intelligence';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { ConnectorVisual } from '../ui/ConnectorVisual';
import {
  Car,
  Bike,
  Search,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Zap,
  Info,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';

export const SmartVehicleSearchWizard: React.FC = () => {
  const router = useRouter();
  const { completeOnboarding, addVehicle } = useEV();

  // Wizard state
  const [vehicleType, setVehicleType] = useState<VehicleCategory>('car');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<VehicleSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Selected vehicle for confirmation
  const [selectedVehicle, setSelectedVehicle] = useState<NormalizedVehicleSpec | null>(null);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [nickname, setNickname] = useState<string>('');
  const [color, setColor] = useState<string>('#00FF66');

  // Custom vehicle modal state
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [customBrand, setCustomBrand] = useState<string>('');
  const [customModel, setCustomModel] = useState<string>('');
  const [customVariant, setCustomVariant] = useState<string>('');
  const [customYear, setCustomYear] = useState<number>(2024);
  const [customBattery, setCustomBattery] = useState<string>('');
  const [customRange, setCustomRange] = useState<string>('');
  const [customConnector, setCustomConnector] = useState<ConnectorType | 'UNKNOWN'>('Type 2');
  const [customMaxAc, setCustomMaxAc] = useState<string>('3.3');
  const [customMaxDc, setCustomMaxDc] = useState<string>('0');
  const [customNotes, setCustomNotes] = useState<string>('');

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 280);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch search results from server-side API
  useEffect(() => {
    let isCurrent = true;

    async function fetchVehicles() {
      setIsLoading(true);
      setSearchError(null);

      try {
        const url = `/api/vehicles/search?q=${encodeURIComponent(debouncedQuery)}&category=${vehicleType}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Vehicle information is temporarily unavailable.');
        const data = await res.json();

        if (isCurrent) {
          setSearchResults(data.results || []);
        }
      } catch (err: any) {
        if (isCurrent) {
          setSearchError('Vehicle information is temporarily unavailable.');
          setSearchResults([]);
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    fetchVehicles();

    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery, vehicleType]);

  // User selects an exact vehicle from search
  const handleSelectVehicle = async (item: VehicleSearchResult) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/vehicles/${item.id}`);
      if (!res.ok) throw new Error('Could not retrieve vehicle specifications.');
      const data = await res.json();

      if (data.vehicle) {
        setSelectedVehicle(data.vehicle);
        setNickname(`${data.vehicle.manufacturer} ${data.vehicle.model}`);
        setIsConfirming(true);
      }
    } catch (err) {
      setSearchError('Could not retrieve full specifications for this vehicle.');
    } finally {
      setIsLoading(false);
    }
  };

  // User confirms vehicle
  const handleConfirmVehicle = async () => {
    if (!selectedVehicle) return;

    await completeOnboarding({
      category: selectedVehicle.vehicleType,
      brand: selectedVehicle.manufacturer,
      model: selectedVehicle.model,
      variant: selectedVehicle.variant || '',
      year: selectedVehicle.modelYear || 2024,
      batteryCapacityKwh: selectedVehicle.batteryCapacityKwh || (selectedVehicle.vehicleType === 'two_wheeler' ? 3.7 : 40.0),
      connectorType: (selectedVehicle.connectorType === 'UNKNOWN' ? 'Type 2' : selectedVehicle.connectorType) as ConnectorType,
      maxAcKw: selectedVehicle.maximumAcPowerKw || 3.3,
      maxDcKw: selectedVehicle.maximumDcPowerKw || 0,
      claimedRangeKm: selectedVehicle.claimedRangeKm || 150,
      twoWheelerCharging: selectedVehicle.twoWheelerCharging,
      nickname: nickname.trim() || `${selectedVehicle.manufacturer} ${selectedVehicle.model}`,
      color,
      isCustom: false,
    });

    router.push('/dashboard');
  };

  // Handle custom vehicle submit
  const handleSaveCustomVehicle = async () => {
    if (!customBrand.trim() || !customModel.trim()) return;

    const batteryNum = parseFloat(customBattery);
    const rangeNum = parseFloat(customRange);
    const maxAcNum = parseFloat(customMaxAc);
    const maxDcNum = parseFloat(customMaxDc);

    await completeOnboarding({
      category: vehicleType,
      brand: customBrand.trim(),
      model: customModel.trim(),
      variant: customVariant.trim() || 'Custom Edition',
      year: Number(customYear) || 2024,
      batteryCapacityKwh: isNaN(batteryNum) ? (vehicleType === 'two_wheeler' ? 3.5 : 35.0) : batteryNum,
      connectorType: (customConnector === 'UNKNOWN' ? 'Type 2' : customConnector) as ConnectorType,
      maxAcKw: isNaN(maxAcNum) ? 3.3 : maxAcNum,
      maxDcKw: isNaN(maxDcNum) ? 0 : maxDcNum,
      claimedRangeKm: isNaN(rangeNum) ? 140 : rangeNum,
      nickname: `${customBrand} ${customModel}`,
      color: '#00FF66',
      isCustom: true,
    });

    setIsCustomModalOpen(false);
    router.push('/dashboard');
  };

  const sampleQuickChips = vehicleType === 'two_wheeler'
    ? ['Ather 450X', 'Ola S1 Pro', 'Bajaj Chetak', 'TVS iQube', 'Hero Vida V1', 'Revolt RV400']
    : ['Tata Nexon EV', 'MG ZS EV', 'Tata Punch EV', 'Hyundai Ioniq 5', 'Mahindra XUV400', 'BYD Atto 3'];

  return (
    <div className="w-full max-w-3xl mx-auto py-4 sm:py-6 space-y-6">
      {/* 1. Header */}
      {!isConfirming && (
        <div className="text-center space-y-2">
          <Badge variant="neon" size="md">
            SMART VEHICLE INTELLIGENCE
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Add your EV
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-lg mx-auto">
            Search for your exact vehicle and we&apos;ll find its charging specifications.
          </p>
        </div>
      )}

      {/* STEP 1 & 2: Search Flow */}
      {!isConfirming ? (
        <div className="space-y-5">
          {/* Vehicle Category Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setVehicleType('car');
                setSearchQuery('');
              }}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                vehicleType === 'car'
                  ? 'border-[#00FF66] bg-[#00FF66]/10 text-white shadow-[0_0_25px_rgba(0,255,102,0.15)]'
                  : 'border-white/10 bg-[#0D0D12] text-gray-400 hover:border-white/20'
              }`}
            >
              <div
                className={`p-3 rounded-xl ${
                  vehicleType === 'car' ? 'bg-[#00FF66] text-[#070709]' : 'bg-white/5 text-gray-400'
                }`}
              >
                <Car className="w-6 h-6" />
              </div>
              <div>
                <span className="font-bold text-sm text-white block">Electric Car</span>
                <span className="text-[11px] text-gray-400">CCS2, Type 2, NACS, DC Fast</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setVehicleType('two_wheeler');
                setSearchQuery('');
              }}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                vehicleType === 'two_wheeler'
                  ? 'border-[#00FF66] bg-[#00FF66]/10 text-white shadow-[0_0_25px_rgba(0,255,102,0.15)]'
                  : 'border-white/10 bg-[#0D0D12] text-gray-400 hover:border-white/20'
              }`}
            >
              <div
                className={`p-3 rounded-xl ${
                  vehicleType === 'two_wheeler' ? 'bg-[#00FF66] text-[#070709]' : 'bg-white/5 text-gray-400'
                }`}
              >
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <span className="font-bold text-sm text-white block">Electric Bike / Scooter</span>
                <span className="text-[11px] text-gray-400">Ola, Ather, Chetak, TVS, 15A Sockets</span>
              </div>
            </button>
          </div>

          {/* Search Box */}
          <Card className="p-5 sm:p-6 bg-[#0D0D14] border-white/15 space-y-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`🔍 Search vehicle... (e.g. ${sampleQuickChips[0]}, ${sampleQuickChips[1]})`}
                className="w-full bg-[#12121A] border border-white/20 focus:border-[#00FF66] rounded-2xl pl-4 pr-12 py-3.5 text-sm sm:text-base text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#00FF66] transition-all"
                autoFocus
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {isLoading && (
                  <div className="w-4 h-4 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin" />
                )}
                <Search className="w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] font-mono uppercase text-gray-500 mr-1">Try:</span>
              {sampleQuickChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSearchQuery(chip)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-gray-300 hover:text-white transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </Card>

          {/* Search Results List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-mono text-gray-400">
                {searchResults.length} Match{searchResults.length === 1 ? '' : 'es'} Found
              </span>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(true)}
                className="text-xs text-[#00FF66] hover:underline font-semibold"
              >
                Can&apos;t find your vehicle? → Add Custom Vehicle
              </button>
            </div>

            {searchError ? (
              <Card className="p-6 bg-red-950/20 border-red-500/30 text-center space-y-2">
                <AlertTriangle className="w-6 h-6 text-red-400 mx-auto" />
                <p className="text-xs text-red-300">{searchError}</p>
              </Card>
            ) : searchResults.length === 0 && !isLoading ? (
              <Card className="p-8 bg-[#0D0D14] border-white/10 text-center space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-white/5 text-gray-400 flex items-center justify-center mx-auto">
                  <Search className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white">We couldn&apos;t find that vehicle.</h4>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Check your spelling or add your custom vehicle specifications manually.
                </p>
                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCustomModalOpen(true)}
                  >
                    + Add Custom Vehicle
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-2">
                {searchResults.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#0D0D14] border border-white/10 hover:border-[#00FF66]/50 hover:bg-[#12121A] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[#00FF66]/10 text-gray-300 group-hover:text-[#00FF66] flex items-center justify-center font-bold shrink-0 transition-colors">
                        {item.vehicleType === 'two_wheeler' ? (
                          <Bike className="w-5 h-5" />
                        ) : (
                          <Car className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-white text-sm sm:text-base">
                            {item.manufacturer} {item.model}
                          </h3>
                          <Badge variant="compatible" size="sm">
                            {item.vehicleType === 'two_wheeler' ? '2-Wheeler' : 'Car'}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mt-0.5 font-mono">
                          <span>{item.variant || 'Standard'}</span>
                          <span>•</span>
                          <span>{item.modelYear || 2024}</span>
                          {item.batteryCapacityKwh && (
                            <>
                              <span>•</span>
                              <span className="text-gray-300">{item.batteryCapacityKwh} kWh</span>
                            </>
                          )}
                          {item.connectorType && item.connectorType !== 'UNKNOWN' && (
                            <>
                              <span>•</span>
                              <span className="text-[#00FF66]">{item.connectorType}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="neon"
                      size="sm"
                      onClick={() => handleSelectVehicle(item)}
                      className="shrink-0 self-end sm:self-auto px-4"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Select
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* STEP 3: Exact Vehicle Confirmation Screen */
        <Card className="p-6 sm:p-8 bg-[#0D0D12] border-[#00FF66]/40 shadow-[0_0_30px_rgba(0,255,102,0.15)] space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-[#00FF66] text-[#070709] font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-[#00FF66] font-bold uppercase tracking-wider">
                  VERIFIED SPECIFICATION CONFIRMATION
                </span>
                <h2 className="text-2xl font-bold text-white">Is this your vehicle?</h2>
              </div>
            </div>
            <Badge variant="neon">
              {selectedVehicle?.dataConfidence === 'CONFIRMED'
                ? 'CONFIRMED SPECS'
                : 'VERIFIED REPOSITORY'}
            </Badge>
          </div>

          <div className="p-5 rounded-2xl bg-[#121218] border border-white/10 space-y-4">
            {/* Header: Brand & Model */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold">
                  {selectedVehicle?.vehicleType === 'two_wheeler' ? (
                    <Bike className="w-6 h-6" />
                  ) : (
                    <Car className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-white">
                    {selectedVehicle?.manufacturer} {selectedVehicle?.model}
                  </h3>
                  <p className="text-xs text-gray-400 font-mono">
                    {selectedVehicle?.variant || 'Standard'} • {selectedVehicle?.modelYear || 2024} •{' '}
                    {selectedVehicle?.vehicleType === 'two_wheeler' ? 'Electric Two-Wheeler' : 'Electric Car'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Color:</span>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-7 h-7 rounded-lg bg-transparent border border-white/20 cursor-pointer"
                />
              </div>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-white/10">
              <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
                <span className="text-gray-400 block text-[10px] uppercase">Battery Capacity</span>
                <span className="text-white font-bold text-sm">
                  {selectedVehicle?.batteryCapacityKwh
                    ? `${selectedVehicle.batteryCapacityKwh} kWh`
                    : 'Not available'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
                <span className="text-gray-400 block text-[10px] uppercase">Factory Range</span>
                <span className="text-white font-bold text-sm">
                  {selectedVehicle?.claimedRangeKm
                    ? `${selectedVehicle.claimedRangeKm} km`
                    : 'Not available'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
                <span className="text-gray-400 block text-[10px] uppercase">Connector Port</span>
                <span className="text-[#00FF66] font-bold text-sm font-mono">
                  {selectedVehicle?.connectorType && selectedVehicle.connectorType !== 'UNKNOWN'
                    ? selectedVehicle.connectorType
                    : 'Not available'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 space-y-0.5">
                <span className="text-gray-400 block text-[10px] uppercase">Max DC Speed</span>
                <span className="text-white font-bold text-sm">
                  {selectedVehicle?.maximumDcPowerKw && selectedVehicle.maximumDcPowerKw > 0
                    ? `${selectedVehicle.maximumDcPowerKw} kW`
                    : selectedVehicle?.maximumAcPowerKw
                    ? `${selectedVehicle.maximumAcPowerKw} kW (AC)`
                    : 'Not available'}
                </span>
              </div>
            </div>

            {/* Source Transparency */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-400 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-white font-semibold block text-[11px]">
                  Specifications sourced from: {selectedVehicle?.source}
                </span>
                <p className="text-[10px] text-gray-500 font-mono">
                  Confidence level: {selectedVehicle?.dataConfidence} • Last verified:{' '}
                  {selectedVehicle?.lastVerifiedAt}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setIsConfirming(false)}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Choose Another
            </Button>

            <Button
              variant="neon"
              size="lg"
              onClick={handleConfirmVehicle}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Confirm Vehicle
            </Button>
          </div>
        </Card>
      )}

      {/* CUSTOM VEHICLE MODAL */}
      <Modal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        title="Add Custom Vehicle"
        description="Enter available specifications. Unknown fields will safely default to uncertain compatibility."
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs">
          {/* Warning Banner */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Some specifications are unknown. Charger compatibility may be limited until they are provided.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Manufacturer / Brand *"
              placeholder="E.g., Mahindra, Oben, Revolt"
              value={customBrand}
              onChange={(e) => setCustomBrand(e.target.value)}
              required
            />
            <Input
              label="Model Name *"
              placeholder="E.g., Rorr, RV400, Custom EV"
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Variant (Optional)"
              placeholder="E.g., Pro, Long Range"
              value={customVariant}
              onChange={(e) => setCustomVariant(e.target.value)}
            />
            <Input
              label="Model Year"
              type="number"
              value={String(customYear)}
              onChange={(e) => setCustomYear(Number(e.target.value))}
            />
            <div>
              <label className="block text-gray-400 font-mono text-[10px] uppercase mb-1">
                Vehicle Type
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleCategory)}
                className="w-full bg-[#12121A] border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="car">Electric Car</option>
                <option value="two_wheeler">Electric Two-Wheeler</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Battery (kWh)"
              placeholder="E.g., 40.5 (or leave blank)"
              value={customBattery}
              onChange={(e) => setCustomBattery(e.target.value)}
            />
            <Input
              label="Range (km)"
              placeholder="E.g., 350 (or leave blank)"
              value={customRange}
              onChange={(e) => setCustomRange(e.target.value)}
            />
            <div>
              <label className="block text-gray-400 font-mono text-[10px] uppercase mb-1">
                Connector Type
              </label>
              <select
                value={customConnector}
                onChange={(e) => setCustomConnector(e.target.value as any)}
                className="w-full bg-[#12121A] border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Type 2">Type 2 / AC (Universal)</option>
                <option value="CCS2">CCS2 (DC Fast + AC)</option>
                <option value="NACS">NACS (Tesla standard)</option>
                <option value="CHAdeMO">CHAdeMO (DC)</option>
                <option value="GB/T">GB/T</option>
                <option value="UNKNOWN">Unknown / Not sure</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCustomModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="neon"
              size="sm"
              disabled={!customBrand.trim() || !customModel.trim()}
              onClick={handleSaveCustomVehicle}
            >
              Save Custom Vehicle
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
