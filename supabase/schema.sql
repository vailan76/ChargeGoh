-- =========================================================
-- CHARGEGOH — SUPABASE DATABASE SCHEMA (PRODUCTION READY)
-- Run this in your Supabase SQL Editor to set up all tables and RLS
-- =========================================================

-- 1. Create Profiles Table (Linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  has_completed_onboarding boolean default false,
  active_vehicle_id uuid,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- 2. Create Vehicles Table (using gen_random_uuid())
create table if not exists public.vehicles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  brand text not null,
  model text not null,
  variant text not null,
  year integer not null,
  battery_capacity_kwh numeric(6,2) not null,
  connector_type text not null,
  max_ac_kw numeric(6,2) not null,
  max_dc_kw numeric(6,2) not null,
  claimed_range_km integer not null,
  nickname text,
  color text,
  photo_url text,
  is_custom boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Vehicles
alter table public.vehicles enable row level security;

-- Vehicles Policies
create policy "Users can view own vehicles" on public.vehicles
  for select using (auth.uid() = user_id);

create policy "Users can insert own vehicles" on public.vehicles
  for insert with check (auth.uid() = user_id);

create policy "Users can update own vehicles" on public.vehicles
  for update using (auth.uid() = user_id);

create policy "Users can delete own vehicles" on public.vehicles
  for delete using (auth.uid() = user_id);

-- 3. Create EV Performance Records Table
create table if not exists public.ev_performance_records (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete set null,
  record_date date not null default current_date,
  starting_battery_percent numeric(5,2) not null,
  ending_battery_percent numeric(5,2) not null,
  distance_km numeric(7,2) not null,
  charging_before_percent numeric(5,2),
  charging_after_percent numeric(5,2),
  weather text,
  driving_conditions text,
  climate_control_used boolean default false,
  driving_mode text,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on EV Performance Records
alter table public.ev_performance_records enable row level security;

-- Performance Records Policies
create policy "Users can view own performance records" on public.ev_performance_records
  for select using (auth.uid() = user_id);

create policy "Users can insert own performance records" on public.ev_performance_records
  for insert with check (auth.uid() = user_id);

create policy "Users can update own performance records" on public.ev_performance_records
  for update using (auth.uid() = user_id);

create policy "Users can delete own performance records" on public.ev_performance_records
  for delete using (auth.uid() = user_id);

-- 4. Create Charging Plans Table
create table if not exists public.charging_plans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete set null,
  title text not null,
  origin text,
  destination text,
  starting_battery_percent numeric(5,2) not null,
  target_battery_percent numeric(5,2) not null,
  desired_arrival_battery_percent numeric(5,2),
  estimated_charge_time_minutes integer,
  recommended_station_id text,
  recommended_station_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Charging Plans
alter table public.charging_plans enable row level security;

-- Charging Plans Policies
create policy "Users can view own charging plans" on public.charging_plans
  for select using (auth.uid() = user_id);

create policy "Users can insert own charging plans" on public.charging_plans
  for insert with check (auth.uid() = user_id);

create policy "Users can update own charging plans" on public.charging_plans
  for update using (auth.uid() = user_id);

create policy "Users can delete own charging plans" on public.charging_plans
  for delete using (auth.uid() = user_id);

-- 5. Create Saved Trips Table
create table if not exists public.saved_trips (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete set null,
  title text not null,
  origin text not null,
  destination text not null,
  distance_km numeric(8,2) not null,
  estimated_travel_time_minutes integer,
  starting_battery_percent numeric(5,2) not null,
  estimated_arrival_battery_percent numeric(5,2),
  charging_stops_count integer default 0,
  stops_data jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Saved Trips
alter table public.saved_trips enable row level security;

-- Saved Trips Policies
create policy "Users can view own saved trips" on public.saved_trips
  for select using (auth.uid() = user_id);

create policy "Users can insert own saved trips" on public.saved_trips
  for insert with check (auth.uid() = user_id);

create policy "Users can update own saved trips" on public.saved_trips
  for update using (auth.uid() = user_id);

create policy "Users can delete own saved trips" on public.saved_trips
  for delete using (auth.uid() = user_id);

-- 6. Create Favorite Chargers Table
create table if not exists public.favorite_chargers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  station_id text not null,
  station_name text not null,
  operator text,
  address text,
  connector_type text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Favorite Chargers
alter table public.favorite_chargers enable row level security;

-- Favorite Chargers Policies
create policy "Users can view own favorite chargers" on public.favorite_chargers
  for select using (auth.uid() = user_id);

create policy "Users can insert own favorite chargers" on public.favorite_chargers
  for insert with check (auth.uid() = user_id);

create policy "Users can delete own favorite chargers" on public.favorite_chargers
  for delete using (auth.uid() = user_id);
