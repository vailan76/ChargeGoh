'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { EVVehicle, ConnectorType } from '@/lib/types';
import { CONNECTOR_DESCRIPTIONS, PRESET_EV_DATABASE } from '@/lib/data/ev-database';
import { useEV } from '@/lib/context/ev-context';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

interface EditEvModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicleToEdit: EVVehicle | null;
}

export const EditEvModal: React.FC<EditEvModalProps> = ({ isOpen, onClose, vehicleToEdit }) => {
  const { updateVehicle } = useEV();

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [year, setYear] = useState(2024);
  const [batteryCapacityKwh, setBatteryCapacityKwh] = useState(40.5);
  const [connectorType, setConnectorType] = useState<ConnectorType>('CCS2');
  const [maxAcKw, setMaxAcKw] = useState(7.2);
  const [maxDcKw, setMaxDcKw] = useState(60);
  const [claimedRangeKm, setClaimedRangeKm] = useState(453);
  const [nickname, setNickname] = useState('');
  const [color, setColor] = useState('#00FF66');

  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (vehicleToEdit) {
      setBrand(vehicleToEdit.brand);
      setModel(vehicleToEdit.model);
      setVariant(vehicleToEdit.variant);
      setYear(vehicleToEdit.year);
      setBatteryCapacityKwh(vehicleToEdit.batteryCapacityKwh);
      setConnectorType(vehicleToEdit.connectorType);
      setMaxAcKw(vehicleToEdit.maxAcKw);
      setMaxDcKw(vehicleToEdit.maxDcKw);
      setClaimedRangeKm(vehicleToEdit.claimedRangeKm);
      setNickname(vehicleToEdit.nickname || '');
      setColor(vehicleToEdit.color || '#00FF66');
    }
  }, [vehicleToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleToEdit) return;

    setIsSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    const success = await updateVehicle(vehicleToEdit.id, {
      brand,
      model,
      variant,
      year: Number(year),
      batteryCapacityKwh: Number(batteryCapacityKwh),
      connectorType,
      maxAcKw: Number(maxAcKw),
      maxDcKw: Number(maxDcKw),
      claimedRangeKm: Number(claimedRangeKm),
      nickname: nickname || undefined,
      color,
    });

    setIsSaving(false);

    if (success) {
      setSuccessMsg('EV Profile updated successfully!');
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1000);
    } else {
      setErrorMsg('Unable to save your EV details. Please check your connection and try again.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Vehicle Specifications"
      description={`Update specs for ${vehicleToEdit ? `${vehicleToEdit.brand} ${vehicleToEdit.model}` : 'your EV'}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {successMsg && (
          <div className="p-3 rounded-xl bg-[#00FF66]/10 border border-[#00FF66]/30 text-xs text-[#00FF66] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Brand / Make" value={brand} onChange={(e) => setBrand(e.target.value)} required />
          <Input label="Model" value={model} onChange={(e) => setModel(e.target.value)} required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Variant / Trim" value={variant} onChange={(e) => setVariant(e.target.value)} required />
          <Input label="Manufacturing Year" type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Usable Battery Capacity (kWh)"
            type="number"
            step="0.1"
            value={batteryCapacityKwh}
            onChange={(e) => setBatteryCapacityKwh(Number(e.target.value))}
            required
          />
          <Input
            label="Claimed WLTP Range (km)"
            type="number"
            value={claimedRangeKm}
            onChange={(e) => setClaimedRangeKm(Number(e.target.value))}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            label="Connector Port"
            value={connectorType}
            onChange={(e) => setConnectorType(e.target.value as ConnectorType)}
            options={[
              { value: 'CCS2', label: 'CCS2' },
              { value: 'Type 2', label: 'Type 2' },
              { value: 'NACS', label: 'NACS (Tesla)' },
              { value: 'CHAdeMO', label: 'CHAdeMO' },
              { value: 'GB/T', label: 'GB/T' },
            ]}
          />
          <Input
            label="Max AC Speed (kW)"
            type="number"
            step="0.1"
            value={maxAcKw}
            onChange={(e) => setMaxAcKw(Number(e.target.value))}
            required
          />
          <Input
            label="Max DC Fast (kW)"
            type="number"
            value={maxDcKw}
            onChange={(e) => setMaxDcKw(Number(e.target.value))}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Vehicle Nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="E.g. Cyber Nexon"
          />
          <div>
            <label className="text-xs font-medium text-gray-300 block mb-1.5">Color Accent</label>
            <div className="flex items-center gap-2">
              {['#00FF66', '#00E5FF', '#3B82F6', '#A855F7', '#EC4899', '#EAB308', '#FFFFFF'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color === hex ? 'scale-110 border-white' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white/5 text-[11px] text-gray-400 flex items-center gap-2 border border-white/5">
          <ShieldCheck className="w-4 h-4 text-[#00FF66] shrink-0" />
          <span>Edits are saved directly to your private Supabase profile via RLS.</span>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
          <Button variant="ghost" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="neon" size="sm" type="submit" isLoading={isSaving}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
