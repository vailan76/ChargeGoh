'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  EVVehicle,
  UserProfile,
  WeeklyCheckInRecord,
  EVPerformanceRecord,
  FavoriteCharger,
} from '../types';
import { createClient, cleanSupabaseUrl, cleanSupabaseKey } from '../supabase/client';
import { calculatePerformance } from '../services/performance-engine';

interface EVContextType {
  user: UserProfile | null;
  vehicles: EVVehicle[];
  activeVehicle: EVVehicle | null;
  performanceRecords: EVPerformanceRecord[];
  weeklyCheckIns: WeeklyCheckInRecord[];
  favoriteChargers: FavoriteCharger[];
  recentlyUsedStationIds: string[];
  personalizedInsightsEnabled: boolean;
  isLoading: boolean;
  isSupabaseConnected: boolean;
  login: (email: string, password?: string) => Promise<{ error?: string }>;
  signup: (name: string, email: string, password?: string) => Promise<{ error?: string; requiresEmailConfirmation?: boolean }>;
  updateProfile: (name: string, email?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ error?: string }>;
  addVehicle: (vehicle: Omit<EVVehicle, 'id' | 'createdAt'>) => Promise<EVVehicle | null>;
  updateVehicle: (id: string, updated: Partial<EVVehicle>) => Promise<boolean>;
  setActiveVehicleId: (id: string) => void;
  completeOnboarding: (vehicle: Omit<EVVehicle, 'id' | 'createdAt'>) => Promise<boolean>;
  addPerformanceRecord: (record: {
    recordDate: string;
    startingBatteryPercent: number;
    endingBatteryPercent: number;
    distanceKm: number;
    chargingBeforePercent?: number;
    chargingAfterPercent?: number;
    weather?: string;
    drivingConditions?: string;
    climateControlUsed?: boolean;
    drivingMode?: string;
    notes?: string;
  }) => Promise<EVPerformanceRecord | null>;
  updatePerformanceRecord: (id: string, updated: Partial<EVPerformanceRecord>) => Promise<boolean>;
  deletePerformanceRecord: (id: string) => Promise<boolean>;
  addWeeklyCheckIn: (record: Omit<WeeklyCheckInRecord, 'id' | 'date'>) => void;
  toggleFavoriteCharger: (station: {
    id: string;
    name: string;
    operator: string;
    address?: string;
    connectorType?: string;
  }) => Promise<boolean>;
  isFavoriteCharger: (stationId: string) => boolean;
  markStationAsUsed: (stationId: string) => void;
  setPersonalizedInsightsEnabled: (enabled: boolean) => void;
  clearPerformanceRecords: () => Promise<boolean>;
  clearSavedTrips: () => Promise<boolean>;
  clearFavorites: () => Promise<boolean>;
  exportUserData: () => string;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr_demo_101',
  name: 'Alex Vance',
  email: 'alex@chargegoh.app',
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
  const [performanceRecords, setPerformanceRecords] = useState<EVPerformanceRecord[]>([]);
  const [weeklyCheckIns, setWeeklyCheckIns] = useState<WeeklyCheckInRecord[]>([]);
  const [favoriteChargers, setFavoriteChargers] = useState<FavoriteCharger[]>([]);
  const [recentlyUsedStationIds, setRecentlyUsedStationIds] = useState<string[]>([]);
  const [personalizedInsightsEnabled, setPersonalizedInsightsEnabledState] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);

  const supabase = createClient();

  // Load user profile, vehicles, performance records & favorites from Supabase
  const loadSupabaseUserData = async (userId: string, email: string) => {
    try {
      // 1. Fetch Profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // 2. Fetch Vehicles
      const { data: vehiclesData } = await supabase
        .from('vehicles')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      const mappedVehicles: EVVehicle[] = (vehiclesData || []).map((v) => ({
        id: v.id,
        brand: v.brand,
        model: v.model,
        variant: v.variant,
        year: v.year,
        batteryCapacityKwh: Number(v.battery_capacity_kwh),
        connectorType: v.connector_type,
        maxAcKw: Number(v.max_ac_kw),
        maxDcKw: Number(v.max_dc_kw),
        claimedRangeKm: Number(v.claimed_range_km),
        nickname: v.nickname,
        color: v.color,
        photoUrl: v.photo_url,
        isCustom: v.is_custom,
        createdAt: v.created_at,
      }));

      setVehicles(mappedVehicles);

      const hasVehicles = mappedVehicles.length > 0;
      const targetActiveId = profile?.active_vehicle_id || (hasVehicles ? mappedVehicles[0].id : undefined);

      if (targetActiveId) {
        setActiveVehicleIdState(targetActiveId);
      }

      // 3. Fetch EV Performance Records
      const { data: recordsData } = await supabase
        .from('ev_performance_records')
        .select('*')
        .eq('user_id', userId)
        .order('record_date', { ascending: false });

      const mappedRecords: EVPerformanceRecord[] = (recordsData || []).map((r) => {
        const calc = calculatePerformance(
          Number(r.starting_battery_percent),
          Number(r.ending_battery_percent),
          Number(r.distance_km)
        );

        return {
          id: r.id,
          userId: r.user_id,
          vehicleId: r.vehicle_id,
          recordDate: r.record_date,
          startingBatteryPercent: Number(r.starting_battery_percent),
          endingBatteryPercent: Number(r.ending_battery_percent),
          distanceKm: Number(r.distance_km),
          batteryUsedPercent: calc.batteryUsedPercent,
          distancePerPercent: calc.distancePerPercent,
          estimatedFullRangeKm: calc.estimatedFullRangeKm,
          isOutlier: calc.isOutlier,
          weather: r.weather,
          drivingConditions: r.driving_conditions,
          climateControlUsed: r.climate_control_used,
          drivingMode: r.driving_mode,
          notes: r.notes,
          createdAt: r.created_at,
        };
      });

      setPerformanceRecords(mappedRecords);

      // 4. Fetch Favorite Chargers
      try {
        const { data: favsData } = await supabase
          .from('favorite_chargers')
          .select('*')
          .eq('user_id', userId);

        if (favsData) {
          setFavoriteChargers(
            favsData.map((f) => ({
              id: f.id,
              userId: f.user_id,
              stationId: f.station_id,
              stationName: f.station_name,
              operator: f.operator,
              address: f.address,
              connectorType: f.connector_type,
              createdAt: f.created_at,
            }))
          );
        }
      } catch (favErr) {
        console.warn('Could not load favorites from Supabase, checking local storage:', favErr);
        const localFavs = localStorage.getItem('chargegoh_favorite_chargers');
        if (localFavs) setFavoriteChargers(JSON.parse(localFavs));
      }

      // Robust name resolution
      let metaName = '';
      try {
        const { data: authUserData } = await supabase.auth.getUser();
        metaName =
          authUserData?.user?.user_metadata?.full_name ||
          authUserData?.user?.user_metadata?.name ||
          '';
      } catch (_) {}

      let cachedName = '';
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('chargego_user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.id === userId && parsed.name) {
              cachedName = parsed.name;
            }
          } catch (_) {}
        }
      }

      const resolvedName =
        profile?.full_name ||
        profile?.name ||
        metaName ||
        cachedName ||
        (email ? email.split('@')[0] : 'Driver');

      const activeUser: UserProfile = {
        id: userId,
        name: resolvedName,
        email: email,
        hasCompletedOnboarding: profile?.has_completed_onboarding ?? hasVehicles,
        activeVehicleId: targetActiveId,
      };

      setUser(activeUser);
      localStorage.setItem('chargego_user', JSON.stringify(activeUser));
      return activeUser;
    } catch (err) {
      console.error('Error loading Supabase user data:', err);
      return null;
    }
  };

  // Check auth session on load
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      setIsLoading(true);
      const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
      const key = cleanSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

      // Load local settings
      const localInsights = localStorage.getItem('chargegoh_personalized_insights');
      if (localInsights !== null) {
        setPersonalizedInsightsEnabledState(localInsights === 'true');
      }

      const localRecent = localStorage.getItem('chargegoh_recently_used_chargers');
      if (localRecent) {
        setRecentlyUsedStationIds(JSON.parse(localRecent));
      }

      if (url && key && !url.includes('your-supabase-project') && !url.includes('demo-project')) {
        setIsSupabaseConnected(true);
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user && isMounted) {
            await loadSupabaseUserData(session.user.id, session.user.email || '');
          } else if (isMounted) {
            setUser(null);
            setVehicles([]);
            setPerformanceRecords([]);
          }

          const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (!isMounted) return;
            if (session?.user) {
              await loadSupabaseUserData(session.user.id, session.user.email || '');
            } else {
              setUser(null);
              setVehicles([]);
              setPerformanceRecords([]);
            }
          });

          if (isMounted) setIsLoading(false);
          return () => {
            authListener.subscription.unsubscribe();
          };
        } catch (e) {
          console.error('Supabase init error:', e);
          if (isMounted) setIsLoading(false);
        }
      } else {
        // Fallback for demo mode
        setIsSupabaseConnected(false);
        const storedUser = localStorage.getItem('chargego_user');
        const storedVehicles = localStorage.getItem('chargego_vehicles');
        const storedActiveId = localStorage.getItem('chargego_active_vehicle_id');
        const storedRecords = localStorage.getItem('chargego_performance_records');
        const storedFavs = localStorage.getItem('chargegoh_favorite_chargers');

        if (storedUser && isMounted) {
          setUser(JSON.parse(storedUser));
        } else if (isMounted) {
          setUser(DEFAULT_USER);
        }

        if (storedVehicles && isMounted) {
          const parsed = JSON.parse(storedVehicles);
          setVehicles(parsed);
          setActiveVehicleIdState(storedActiveId || (parsed.length > 0 ? parsed[0].id : undefined));
        } else if (isMounted) {
          setVehicles([DEFAULT_VEHICLE]);
          setActiveVehicleIdState(DEFAULT_VEHICLE.id);
        }

        if (storedRecords && isMounted) {
          setPerformanceRecords(JSON.parse(storedRecords));
        }

        if (storedFavs && isMounted) {
          setFavoriteChargers(JSON.parse(storedFavs));
        }

        if (isMounted) setIsLoading(false);
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, password?: string): Promise<{ error?: string }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail) {
        return { error: 'Please enter your email address.' };
      }
      if (!password) {
        return { error: 'Please enter your password.' };
      }

      if (isSupabaseConnected && password) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          const msg = (error.message || '').toLowerCase();
          if (
            msg.includes('invalid login credentials') ||
            msg.includes('invalid_credentials') ||
            msg.includes('user not found') ||
            msg.includes('wrong credentials')
          ) {
            return { error: 'Email or password is incorrect.' };
          }
          if (msg.includes('email not confirmed') || msg.includes('unconfirmed')) {
            return { error: 'Please verify your email before logging in.' };
          }
          if (msg.includes('too many') || msg.includes('rate limit') || msg.includes('over_request_rate_limit')) {
            return { error: 'Too many login attempts. Please try again later.' };
          }
          if (msg.includes('network') || msg.includes('fetch failed') || msg.includes('failed to fetch')) {
            return { error: 'Unable to connect. Please check your internet connection.' };
          }
          return { error: 'Email or password is incorrect.' };
        }

        if (data.user) {
          await loadSupabaseUserData(data.user.id, data.user.email || cleanEmail);
        }
        return {};
      } else {
        let savedName = '';
        const storedUser = localStorage.getItem('chargego_user');
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed.name) savedName = parsed.name;
          } catch (_) {}
        }
        const defaultName = savedName || (email.includes('@') ? email.split('@')[0] : email);

        const dummyUser: UserProfile = {
          id: `usr_${Date.now()}`,
          name: defaultName,
          email: email,
          hasCompletedOnboarding: vehicles.length > 0,
          activeVehicleId: activeVehicleId,
        };
        setUser(dummyUser);
        localStorage.setItem('chargego_user', JSON.stringify(dummyUser));
        return {};
      }
    } catch (err: any) {
      return { error: err.message || 'Login failed' };
    }
  };

  const signup = async (
    name: string,
    email: string,
    password?: string
  ): Promise<{ error?: string; requiresEmailConfirmation?: boolean }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();

      if (isSupabaseConnected && password) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: cleanName, name: cleanName },
          },
        });

        if (error) {
          return { error: error.message };
        }

        if (data.user) {
          try {
            await supabase.from('profiles').upsert({
              id: data.user.id,
              full_name: cleanName,
              name: cleanName,
              email: cleanEmail,
              has_completed_onboarding: false,
            });
          } catch (e) {
            console.warn('Profile table sync warning:', e);
          }

          if (data.session) {
            await loadSupabaseUserData(data.user.id, email);
            return {};
          } else {
            return { requiresEmailConfirmation: true };
          }
        }
        return {};
      } else {
        const dummyUser: UserProfile = {
          id: `usr_${Date.now()}`,
          name: name,
          email: email,
          hasCompletedOnboarding: false,
        };
        setUser(dummyUser);
        localStorage.setItem('chargego_user', JSON.stringify(dummyUser));
        return {};
      }
    } catch (err: any) {
      return { error: err.message || 'Signup failed' };
    }
  };

  const logout = async () => {
    if (isSupabaseConnected) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setVehicles([]);
    setPerformanceRecords([]);
    setFavoriteChargers([]);
    localStorage.removeItem('chargego_user');
    localStorage.removeItem('chargego_vehicles');
    localStorage.removeItem('chargego_active_vehicle_id');
    localStorage.removeItem('chargego_performance_records');
    localStorage.removeItem('chargegoh_favorite_chargers');
  };

  const resetPassword = async (email: string): Promise<{ error?: string }> => {
    try {
      if (isSupabaseConnected) {
        const cleanEmail = email.trim().toLowerCase();
        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://chargegoh.netlify.app';
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${origin}/reset-password`,
        });
        if (error) return { error: error.message };
      }
      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to send reset link' };
    }
  };

  const updatePassword = async (newPassword: string): Promise<{ error?: string }> => {
    try {
      if (isSupabaseConnected) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) return { error: error.message };
      }
      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to update password' };
    }
  };

  const addVehicle = async (vehicleData: Omit<EVVehicle, 'id' | 'createdAt'>): Promise<EVVehicle | null> => {
    try {
      if (isSupabaseConnected && user) {
        const { data, error } = await supabase
          .from('vehicles')
          .insert({
            user_id: user.id,
            brand: vehicleData.brand,
            model: vehicleData.model,
            variant: vehicleData.variant,
            year: vehicleData.year,
            battery_capacity_kwh: vehicleData.batteryCapacityKwh,
            connector_type: vehicleData.connectorType,
            max_ac_kw: vehicleData.maxAcKw,
            max_dc_kw: vehicleData.maxDcKw,
            claimed_range_km: vehicleData.claimedRangeKm,
            nickname: vehicleData.nickname,
            color: vehicleData.color,
            photo_url: vehicleData.photoUrl,
            is_custom: vehicleData.isCustom || false,
          })
          .select()
          .single();

        if (error || !data) {
          console.error('Error adding vehicle to Supabase:', error);
          return null;
        }

        const newVehicle: EVVehicle = {
          id: data.id,
          brand: data.brand,
          model: data.model,
          variant: data.variant,
          year: data.year,
          batteryCapacityKwh: Number(data.battery_capacity_kwh),
          connectorType: data.connector_type,
          maxAcKw: Number(data.max_ac_kw),
          maxDcKw: Number(data.max_dc_kw),
          claimedRangeKm: Number(data.claimed_range_km),
          nickname: data.nickname,
          color: data.color,
          photoUrl: data.photo_url,
          isCustom: data.is_custom,
          createdAt: data.created_at,
        };

        const updatedVehicles = [newVehicle, ...vehicles];
        setVehicles(updatedVehicles);
        setActiveVehicleId(newVehicle.id);
        return newVehicle;
      } else {
        const newVehicle: EVVehicle = {
          ...vehicleData,
          id: `veh_${Date.now()}`,
          createdAt: new Date().toISOString(),
        };

        const updated = [newVehicle, ...vehicles];
        setVehicles(updated);
        setActiveVehicleIdState(newVehicle.id);
        localStorage.setItem('chargego_vehicles', JSON.stringify(updated));
        localStorage.setItem('chargego_active_vehicle_id', newVehicle.id);
        return newVehicle;
      }
    } catch (e) {
      console.error('Error in addVehicle:', e);
      return null;
    }
  };

  const updateVehicle = async (id: string, updatedFields: Partial<EVVehicle>): Promise<boolean> => {
    if (isSupabaseConnected && user) {
      const dbFields: any = {};
      if (updatedFields.brand !== undefined) dbFields.brand = updatedFields.brand;
      if (updatedFields.model !== undefined) dbFields.model = updatedFields.model;
      if (updatedFields.variant !== undefined) dbFields.variant = updatedFields.variant;
      if (updatedFields.year !== undefined) dbFields.year = updatedFields.year;
      if (updatedFields.batteryCapacityKwh !== undefined) dbFields.battery_capacity_kwh = updatedFields.batteryCapacityKwh;
      if (updatedFields.connectorType !== undefined) dbFields.connector_type = updatedFields.connectorType;
      if (updatedFields.maxAcKw !== undefined) dbFields.max_ac_kw = updatedFields.maxAcKw;
      if (updatedFields.maxDcKw !== undefined) dbFields.max_dc_kw = updatedFields.maxDcKw;
      if (updatedFields.claimedRangeKm !== undefined) dbFields.claimed_range_km = updatedFields.claimedRangeKm;
      if (updatedFields.nickname !== undefined) dbFields.nickname = updatedFields.nickname;
      if (updatedFields.color !== undefined) dbFields.color = updatedFields.color;

      const { error } = await supabase
        .from('vehicles')
        .update(dbFields)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating vehicle in Supabase:', error);
        return false;
      }
    }

    const updated = vehicles.map((v) => (v.id === id ? { ...v, ...updatedFields } : v));
    setVehicles(updated);
    if (!isSupabaseConnected) {
      localStorage.setItem('chargego_vehicles', JSON.stringify(updated));
    }
    return true;
  };

  const setActiveVehicleId = async (id: string) => {
    setActiveVehicleIdState(id);
    if (isSupabaseConnected && user) {
      try {
        await supabase
          .from('profiles')
          .update({ active_vehicle_id: id })
          .eq('id', user.id);
      } catch (err) {
        console.warn('Could not update active_vehicle_id in profiles table:', err);
      }
    } else {
      localStorage.setItem('chargego_active_vehicle_id', id);
    }
  };

  const completeOnboarding = async (vehicleData: Omit<EVVehicle, 'id' | 'createdAt'>): Promise<boolean> => {
    const v = await addVehicle(vehicleData);
    if (!v) return false;

    if (isSupabaseConnected && user) {
      await supabase
        .from('profiles')
        .update({
          has_completed_onboarding: true,
          active_vehicle_id: v.id,
        })
        .eq('id', user.id);
    }

    if (user) {
      const updatedUser = {
        ...user,
        hasCompletedOnboarding: true,
        activeVehicleId: v.id,
      };
      setUser(updatedUser);
      if (!isSupabaseConnected) {
        localStorage.setItem('chargego_user', JSON.stringify(updatedUser));
      }
    }

    return true;
  };

  const addPerformanceRecord = async (recordData: {
    recordDate: string;
    startingBatteryPercent: number;
    endingBatteryPercent: number;
    distanceKm: number;
    chargingBeforePercent?: number;
    chargingAfterPercent?: number;
    weather?: string;
    drivingConditions?: string;
    climateControlUsed?: boolean;
    drivingMode?: string;
    notes?: string;
  }): Promise<EVPerformanceRecord | null> => {
    const targetVehicleId = activeVehicleId || (vehicles.length > 0 ? vehicles[0].id : 'default_veh');
    const calc = calculatePerformance(
      recordData.startingBatteryPercent,
      recordData.endingBatteryPercent,
      recordData.distanceKm
    );

    if (!calc.isValid) {
      return null;
    }

    if (isSupabaseConnected && user) {
      const { data, error } = await supabase
        .from('ev_performance_records')
        .insert({
          user_id: user.id,
          vehicle_id: targetVehicleId,
          record_date: recordData.recordDate,
          starting_battery_percent: recordData.startingBatteryPercent,
          ending_battery_percent: recordData.endingBatteryPercent,
          distance_km: recordData.distanceKm,
          charging_before_percent: recordData.chargingBeforePercent,
          charging_after_percent: recordData.chargingAfterPercent,
          weather: recordData.weather,
          driving_conditions: recordData.drivingConditions,
          climate_control_used: recordData.climateControlUsed || false,
          driving_mode: recordData.drivingMode,
          notes: recordData.notes,
        })
        .select()
        .single();

      if (error || !data) {
        console.error('Error adding EV performance record:', error);
        return null;
      }

      const createdRecord: EVPerformanceRecord = {
        id: data.id,
        userId: data.user_id,
        vehicleId: data.vehicle_id,
        recordDate: data.record_date,
        startingBatteryPercent: Number(data.starting_battery_percent),
        endingBatteryPercent: Number(data.ending_battery_percent),
        distanceKm: Number(data.distance_km),
        batteryUsedPercent: calc.batteryUsedPercent,
        distancePerPercent: calc.distancePerPercent,
        estimatedFullRangeKm: calc.estimatedFullRangeKm,
        isOutlier: calc.isOutlier,
        weather: data.weather,
        drivingConditions: data.driving_conditions,
        climateControlUsed: data.climate_control_used,
        drivingMode: data.driving_mode,
        notes: data.notes,
        createdAt: data.created_at,
      };

      setPerformanceRecords((prev) => [createdRecord, ...prev]);
      return createdRecord;
    } else {
      const newRecord: EVPerformanceRecord = {
        id: `perf_${Date.now()}`,
        userId: user?.id || 'demo_user',
        vehicleId: targetVehicleId,
        recordDate: recordData.recordDate,
        startingBatteryPercent: recordData.startingBatteryPercent,
        endingBatteryPercent: recordData.endingBatteryPercent,
        distanceKm: recordData.distanceKm,
        batteryUsedPercent: calc.batteryUsedPercent,
        distancePerPercent: calc.distancePerPercent,
        estimatedFullRangeKm: calc.estimatedFullRangeKm,
        isOutlier: calc.isOutlier,
        weather: recordData.weather,
        drivingConditions: recordData.drivingConditions,
        climateControlUsed: recordData.climateControlUsed,
        drivingMode: recordData.drivingMode,
        notes: recordData.notes,
        createdAt: new Date().toISOString(),
      };

      const updated = [newRecord, ...performanceRecords];
      setPerformanceRecords(updated);
      localStorage.setItem('chargego_performance_records', JSON.stringify(updated));
      return newRecord;
    }
  };

  const updatePerformanceRecord = async (
    id: string,
    updatedFields: Partial<EVPerformanceRecord>
  ): Promise<boolean> => {
    if (isSupabaseConnected && user) {
      const dbFields: any = {};
      if (updatedFields.recordDate !== undefined) dbFields.record_date = updatedFields.recordDate;
      if (updatedFields.startingBatteryPercent !== undefined) dbFields.starting_battery_percent = updatedFields.startingBatteryPercent;
      if (updatedFields.endingBatteryPercent !== undefined) dbFields.ending_battery_percent = updatedFields.endingBatteryPercent;
      if (updatedFields.distanceKm !== undefined) dbFields.distance_km = updatedFields.distanceKm;
      if (updatedFields.weather !== undefined) dbFields.weather = updatedFields.weather;
      if (updatedFields.drivingConditions !== undefined) dbFields.driving_conditions = updatedFields.drivingConditions;
      if (updatedFields.climateControlUsed !== undefined) dbFields.climate_control_used = updatedFields.climateControlUsed;
      if (updatedFields.drivingMode !== undefined) dbFields.driving_mode = updatedFields.drivingMode;
      if (updatedFields.notes !== undefined) dbFields.notes = updatedFields.notes;

      const { error } = await supabase
        .from('ev_performance_records')
        .update(dbFields)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating performance record in Supabase:', error);
        return false;
      }
    }

    setPerformanceRecords((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const merged = { ...r, ...updatedFields };
          const calc = calculatePerformance(
            merged.startingBatteryPercent,
            merged.endingBatteryPercent,
            merged.distanceKm
          );
          return {
            ...merged,
            batteryUsedPercent: calc.batteryUsedPercent,
            distancePerPercent: calc.distancePerPercent,
            estimatedFullRangeKm: calc.estimatedFullRangeKm,
            isOutlier: calc.isOutlier,
          };
        }
        return r;
      })
    );
    return true;
  };

  const deletePerformanceRecord = async (id: string): Promise<boolean> => {
    if (isSupabaseConnected && user) {
      const { error } = await supabase
        .from('ev_performance_records')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting performance record in Supabase:', error);
        return false;
      }
    }

    const updated = performanceRecords.filter((r) => r.id !== id);
    setPerformanceRecords(updated);
    if (!isSupabaseConnected) {
      localStorage.setItem('chargego_performance_records', JSON.stringify(updated));
    }
    return true;
  };

  const addWeeklyCheckIn = (recordData: Omit<WeeklyCheckInRecord, 'id' | 'date'>) => {
    const newRecord: WeeklyCheckInRecord = {
      ...recordData,
      id: `chk_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setWeeklyCheckIns((prev) => [newRecord, ...prev]);
  };

  // Favorite Chargers Operations
  const toggleFavoriteCharger = async (station: {
    id: string;
    name: string;
    operator: string;
    address?: string;
    connectorType?: string;
  }): Promise<boolean> => {
    const isFav = favoriteChargers.some((f) => f.stationId === station.id);

    if (isFav) {
      // Remove from favorites
      if (isSupabaseConnected && user) {
        try {
          await supabase
            .from('favorite_chargers')
            .delete()
            .eq('user_id', user.id)
            .eq('station_id', station.id);
        } catch (err) {
          console.warn('Supabase delete favorite error:', err);
        }
      }
      const updated = favoriteChargers.filter((f) => f.stationId !== station.id);
      setFavoriteChargers(updated);
      localStorage.setItem('chargegoh_favorite_chargers', JSON.stringify(updated));
      return false;
    } else {
      // Add to favorites
      const newFav: FavoriteCharger = {
        id: `fav_${Date.now()}`,
        userId: user?.id || 'demo_user',
        stationId: station.id,
        stationName: station.name,
        operator: station.operator,
        address: station.address,
        connectorType: station.connectorType,
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConnected && user) {
        try {
          await supabase.from('favorite_chargers').insert({
            user_id: user.id,
            station_id: station.id,
            station_name: station.name,
            operator: station.operator,
            address: station.address,
            connector_type: station.connectorType,
          });
        } catch (err) {
          console.warn('Supabase insert favorite error:', err);
        }
      }

      const updated = [newFav, ...favoriteChargers];
      setFavoriteChargers(updated);
      localStorage.setItem('chargegoh_favorite_chargers', JSON.stringify(updated));
      return true;
    }
  };

  const isFavoriteCharger = (stationId: string): boolean => {
    return favoriteChargers.some((f) => f.stationId === stationId);
  };

  const markStationAsUsed = (stationId: string) => {
    const updated = [stationId, ...recentlyUsedStationIds.filter((id) => id !== stationId)].slice(0, 10);
    setRecentlyUsedStationIds(updated);
    localStorage.setItem('chargegoh_recently_used_chargers', JSON.stringify(updated));
  };

  const setPersonalizedInsightsEnabled = (enabled: boolean) => {
    setPersonalizedInsightsEnabledState(enabled);
    localStorage.setItem('chargegoh_personalized_insights', enabled ? 'true' : 'false');
  };

  // Privacy & Data Deletion Controls
  const clearPerformanceRecords = async (): Promise<boolean> => {
    if (isSupabaseConnected && user) {
      try {
        await supabase.from('ev_performance_records').delete().eq('user_id', user.id);
      } catch (e) {
        console.error('Error clearing records in Supabase:', e);
      }
    }
    setPerformanceRecords([]);
    localStorage.removeItem('chargego_performance_records');
    return true;
  };

  const clearSavedTrips = async (): Promise<boolean> => {
    if (isSupabaseConnected && user) {
      try {
        await supabase.from('saved_trips').delete().eq('user_id', user.id);
      } catch (e) {
        console.error('Error clearing saved trips in Supabase:', e);
      }
    }
    localStorage.removeItem('chargegoh_saved_trips');
    return true;
  };

  const clearFavorites = async (): Promise<boolean> => {
    if (isSupabaseConnected && user) {
      try {
        await supabase.from('favorite_chargers').delete().eq('user_id', user.id);
      } catch (e) {
        console.error('Error clearing favorites in Supabase:', e);
      }
    }
    setFavoriteChargers([]);
    localStorage.removeItem('chargegoh_favorite_chargers');
    return true;
  };

  const exportUserData = (): string => {
    const payload = {
      exportDate: new Date().toISOString(),
      platform: 'ChargeGoh',
      version: 'Phase 12',
      user,
      vehicles,
      performanceRecords,
      favoriteChargers,
      recentlyUsedStationIds,
      settings: {
        personalizedInsightsEnabled,
      },
    };
    return JSON.stringify(payload, null, 2);
  };

  const updateProfile = async (
    newName: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const cleanName = newName.trim();
      if (!cleanName) return { success: false, error: 'Name cannot be empty' };

      // 1. Immediately update React state and localStorage
      setUser((prev) => {
        const currentEmail = prev?.email || 'driver@chargegoh.app';
        const currentId = prev?.id || `usr_${Date.now()}`;
        const updated: UserProfile = {
          id: currentId,
          name: cleanName,
          email: currentEmail,
          hasCompletedOnboarding: prev?.hasCompletedOnboarding ?? true,
          activeVehicleId: prev?.activeVehicleId,
        };
        localStorage.setItem('chargego_user', JSON.stringify(updated));
        return updated;
      });

      // 2. Persist to Supabase if connected
      if (isSupabaseConnected) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          const targetId = session?.user?.id || user?.id;

          if (targetId) {
            // Update profiles table (with both full_name and name)
            const { error: profileErr } = await supabase
              .from('profiles')
              .upsert({
                id: targetId,
                full_name: cleanName,
                name: cleanName,
                updated_at: new Date().toISOString(),
              });

            if (profileErr) {
              console.warn('Profiles table sync notice:', profileErr.message);
            }

            // Also update Supabase auth metadata
            const { error: authErr } = await supabase.auth.updateUser({
              data: {
                full_name: cleanName,
                name: cleanName,
              },
            });

            if (authErr) {
              console.warn('Auth user metadata update notice:', authErr.message);
            }
          }
        } catch (dbErr) {
          console.warn('Could not sync profile name to Supabase, saved locally:', dbErr);
        }
      }

      return { success: true };
    } catch (err: any) {
      console.error('Error updating profile name:', err);
      return { success: false, error: err.message || 'Failed to update profile' };
    }
  };

  const activeVehicle = vehicles.find((v) => v.id === activeVehicleId) || (vehicles.length > 0 ? vehicles[0] : null);

  return (
    <EVContext.Provider
      value={{
        user,
        vehicles,
        activeVehicle,
        performanceRecords,
        weeklyCheckIns,
        favoriteChargers,
        recentlyUsedStationIds,
        personalizedInsightsEnabled,
        isLoading,
        isSupabaseConnected,
        login,
        signup,
        updateProfile,
        logout,
        resetPassword,
        updatePassword,
        addVehicle,
        updateVehicle,
        setActiveVehicleId,
        completeOnboarding,
        addPerformanceRecord,
        updatePerformanceRecord,
        deletePerformanceRecord,
        addWeeklyCheckIn,
        toggleFavoriteCharger,
        isFavoriteCharger,
        markStationAsUsed,
        setPersonalizedInsightsEnabled,
        clearPerformanceRecords,
        clearSavedTrips,
        clearFavorites,
        exportUserData,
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
