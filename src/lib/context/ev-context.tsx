'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { EVVehicle, UserProfile, WeeklyCheckInRecord } from '../types';

interface EVContextType {
  user: UserProfile | null;
  vehicles: EVVehicle[];
  activeVehicle: EVVehicle | null;
  weeklyCheckIns: WeeklyCheckInRecord[];
  isLoading: boolean;
  login: (name: string, email: string) => void;
  logout: () => void;
  signup: (name: string, email: string) => void;
  addVehicle: (vehicle: Omit<EVVehicle, 'id' | 'createdAt'>) => EVVehicle;
  updateVehicle: (id: string, updated: Partial<EVVehicle>) => void;
  setActiveVehicleId: (id: string) => void;
  completeOnboarding: (vehicle: Omit<EVVehicle, 'id' | 'createdAt'>) => void;
  addWeeklyCheckIn: (record: Omit<WeeklyCheckInRecord, 'id' | 'date'>) => void;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr_demo_101',
  name: 'Alex Vance',
  email: 'alex@chargego.app',
  hasCompletedOnboarding: true,
  activeVehicleId: 'veh_nexon_default',
};

const DEFAULT_VEHICLE: EVVehicle = {
  id: 'veh_nexon_default',
  brand: 'Tata Motors',
  model: 'Nexon EV',
  variant: 'Nexon EV Max (XZ+)',
  year: 2024,
  batteryCapacityKwh: 40.5,
  connectorType: 'CCS2',
  maxAcKw: 7.2,
  maxDcKw: 60,
  claimedRangeKm: 453,
  nickname: 'Cyber Nexon',
  color: 'Starlight Black',
  createdAt: new Date().toISOString(),
};

const EVContext = createContext<EVContextType | undefined>(undefined);

export const EVProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [vehicles, setVehicles] = useState<EVVehicle[]>([]);
  const [activeVehicleId, setActiveVehicleIdState] = useState<string | undefined>(undefined);
  const [weeklyCheckIns, setWeeklyCheckIns] = useState<WeeklyCheckInRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize from LocalStorage on client mount
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('chargego_user');
      const storedVehicles = localStorage.getItem('chargego_vehicles');
      const storedActiveId = localStorage.getItem('chargego_active_vehicle_id');
      const storedCheckIns = localStorage.getItem('chargego_checkins');

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        // Default demo state for seamless exploration if first time
        setUser(DEFAULT_USER);
        localStorage.setItem('chargego_user', JSON.stringify(DEFAULT_USER));
      }

      if (storedVehicles) {
        const parsed = JSON.parse(storedVehicles);
        setVehicles(parsed);
        if (storedActiveId && parsed.some((v: EVVehicle) => v.id === storedActiveId)) {
          setActiveVehicleIdState(storedActiveId);
        } else if (parsed.length > 0) {
          setActiveVehicleIdState(parsed[0].id);
        }
      } else {
        setVehicles([DEFAULT_VEHICLE]);
        setActiveVehicleIdState(DEFAULT_VEHICLE.id);
        localStorage.setItem('chargego_vehicles', JSON.stringify([DEFAULT_VEHICLE]));
        localStorage.setItem('chargego_active_vehicle_id', DEFAULT_VEHICLE.id);
      }

      if (storedCheckIns) {
        setWeeklyCheckIns(JSON.parse(storedCheckIns));
      }
    } catch (e) {
      console.error('Error reading localStorage:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save changes to LocalStorage
  const saveUserData = (updatedUser: UserProfile | null) => {
    setUser(updatedUser);
    if (updatedUser) {
      localStorage.setItem('chargego_user', JSON.stringify(updatedUser));
    } else {
      localStorage.removeItem('chargego_user');
    }
  };

  const saveVehiclesData = (updatedVehicles: EVVehicle[], activeId?: string) => {
    setVehicles(updatedVehicles);
    localStorage.setItem('chargego_vehicles', JSON.stringify(updatedVehicles));
    
    const targetId = activeId || (updatedVehicles.length > 0 ? updatedVehicles[0].id : undefined);
    if (targetId) {
      setActiveVehicleIdState(targetId);
      localStorage.setItem('chargego_active_vehicle_id', targetId);
    }
  };

  const login = (name: string, email: string) => {
    const newUser: UserProfile = {
      id: `usr_${Date.now()}`,
      name,
      email,
      hasCompletedOnboarding: vehicles.length > 0,
      activeVehicleId: activeVehicleId,
    };
    saveUserData(newUser);
  };

  const signup = (name: string, email: string) => {
    const newUser: UserProfile = {
      id: `usr_${Date.now()}`,
      name,
      email,
      hasCompletedOnboarding: false,
    };
    saveUserData(newUser);
  };

  const logout = () => {
    saveUserData(null);
  };

  const addVehicle = (vehicleData: Omit<EVVehicle, 'id' | 'createdAt'>): EVVehicle => {
    const newVeh: EVVehicle = {
      ...vehicleData,
      id: `veh_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [...vehicles, newVeh];
    saveVehiclesData(updated, newVeh.id);
    return newVeh;
  };

  const updateVehicle = (id: string, updatedFields: Partial<EVVehicle>) => {
    const updated = vehicles.map((v) => (v.id === id ? { ...v, ...updatedFields } : v));
    saveVehiclesData(updated, activeVehicleId);
  };

  const setActiveVehicleId = (id: string) => {
    setActiveVehicleIdState(id);
    localStorage.setItem('chargego_active_vehicle_id', id);
    if (user) {
      const updatedUser = { ...user, activeVehicleId: id };
      setUser(updatedUser);
      localStorage.setItem('chargego_user', JSON.stringify(updatedUser));
    }
  };

  const completeOnboarding = (vehicleData: Omit<EVVehicle, 'id' | 'createdAt'>) => {
    const createdVeh = addVehicle(vehicleData);
    const updatedUser: UserProfile = {
      id: user?.id || `usr_${Date.now()}`,
      name: user?.name || 'EV Driver',
      email: user?.email || 'driver@chargego.app',
      hasCompletedOnboarding: true,
      activeVehicleId: createdVeh.id,
    };
    saveUserData(updatedUser);
  };

  const addWeeklyCheckIn = (recordData: Omit<WeeklyCheckInRecord, 'id' | 'date'>) => {
    const newRecord: WeeklyCheckInRecord = {
      ...recordData,
      id: `chk_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    const updated = [newRecord, ...weeklyCheckIns];
    setWeeklyCheckIns(updated);
    localStorage.setItem('chargego_checkins', JSON.stringify(updated));
  };

  const activeVehicle = vehicles.find((v) => v.id === activeVehicleId) || (vehicles.length > 0 ? vehicles[0] : null);

  return (
    <EVContext.Provider
      value={{
        user,
        vehicles,
        activeVehicle,
        weeklyCheckIns,
        isLoading,
        login,
        logout,
        signup,
        addVehicle,
        updateVehicle,
        setActiveVehicleId,
        completeOnboarding,
        addWeeklyCheckIn,
      }}
    >
      {children}
    </EVContext.Provider>
  );
};

export const useEV = () => {
  const context = useContext(EVContext);
  if (!context) {
    throw new Error('useEV must be used within an EVProvider');
  }
  return context;
};
