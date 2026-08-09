import { EVVehicle, EVPerformanceRecord } from '../types';
import { calculateEstimatedRange, buildEVHealthSummary } from './performance-engine';
import { isTwoWheeler } from './compatibility-engine';
import {
  calculatePersonalizedRangeIntelligence,
  calculatePeriodAnalytics,
  buildEVIntelligenceSummary,
} from './ev-intelligence-engine';

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  metadata?: {
    type?: 'charging_time' | 'range_calc' | 'safety' | 'compatibility' | 'general' | 'intelligence';
    calculatedValues?: Record<string, any>;
    quickFollowUps?: string[];
  };
}

/**
 * Calculates estimated charging duration with realistic BMS taper curve
 */
export function calculateChargingDuration(
  vehicle: EVVehicle | null,
  currentSoC: number,
  targetSoC: number,
  stationPowerKw: number
): {
  totalMinutes: number;
  fastPhaseMinutes: number;
  taperPhaseMinutes: number;
  effectivePowerKw: number;
  energyNeededKwh: number;
} {
  const capacityKwh = vehicle?.batteryCapacityKwh || 40;
  const isBike = isTwoWheeler(vehicle);
  const maxVehicleKw = isBike
    ? vehicle?.maxDcKw || 15
    : stationPowerKw > 22
    ? vehicle?.maxDcKw || 50
    : vehicle?.maxAcKw || 7.2;

  const actualPowerKw = Math.max(1, Math.min(stationPowerKw, maxVehicleKw));
  const socDiff = Math.max(0, targetSoC - currentSoC);
  const totalEnergyNeeded = (socDiff / 100) * capacityKwh;

  // Split into Fast Phase (< 80% SoC) and Taper Phase (80% -> 100% SoC)
  let fastEnergy = 0;
  let taperEnergy = 0;

  if (currentSoC < 80) {
    const fastSocSpan = Math.min(socDiff, Math.max(0, 80 - currentSoC));
    fastEnergy = (fastSocSpan / 100) * capacityKwh;
  }

  if (targetSoC > 80) {
    const taperSocSpan = targetSoC - Math.max(80, currentSoC);
    taperEnergy = (taperSocSpan / 100) * capacityKwh;
  }

  // Fast phase efficiency ~92%
  const fastMinutes = fastEnergy > 0 ? (fastEnergy / (actualPowerKw * 0.92)) * 60 : 0;

  // Taper phase: Power gradually steps down to protect lithium cells
  const taperEffectivePower = Math.max(2.5, actualPowerKw * 0.38);
  const taperMinutes = taperEnergy > 0 ? (taperEnergy / (taperEffectivePower * 0.88)) * 60 : 0;

  const totalMinutes = Math.round(fastMinutes + taperMinutes);

  return {
    totalMinutes,
    fastPhaseMinutes: Math.round(fastMinutes),
    taperPhaseMinutes: Math.round(taperMinutes),
    effectivePowerKw: actualPowerKw,
    energyNeededKwh: Math.round(totalEnergyNeeded * 10) / 10,
  };
}

/**
 * Calculates 15A / 5A Domestic Socket charging time
 */
export function calculateDomesticSocketTime(
  vehicle: EVVehicle | null,
  currentSoC: number,
  targetSoC: number = 100
): {
  hours: number;
  minutes: number;
  netPowerKw: number;
  energyNeededKwh: number;
} {
  const capacityKwh = vehicle?.batteryCapacityKwh || 40;
  const socDiff = Math.max(0, targetSoC - currentSoC);
  const energyNeededKwh = (socDiff / 100) * capacityKwh;

  const netPowerKw = isTwoWheeler(vehicle) ? Math.min(1.2, vehicle?.maxAcKw || 1.2) : 2.8;
  const totalHoursDecimal = energyNeededKwh / netPowerKw;

  const hours = Math.floor(totalHoursDecimal);
  const minutes = Math.round((totalHoursDecimal - hours) * 60);

  return {
    hours,
    minutes,
    netPowerKw,
    energyNeededKwh: Math.round(energyNeededKwh * 10) / 10,
  };
}

/**
 * Deterministic physics-grounded fallback response engine for ChargeGoh AI.
 * Explains verified calculations without hallucinating unmeasured factors.
 */
export function generateCopilotResponse(
  query: string,
  vehicle: EVVehicle | null,
  records: EVPerformanceRecord[] = []
): CopilotMessage {
  const q = query.toLowerCase().trim();
  const summary = buildEVHealthSummary(records);
  const intel = buildEVIntelligenceSummary(vehicle, records, 70);
  const isBike = isTwoWheeler(vehicle);
  const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Your EV';
  const batteryCap = vehicle?.batteryCapacityKwh || (isBike ? 4.0 : 40.5);
  const claimedRange = vehicle?.claimedRangeKm || (isBike ? 150 : 400);
  const realWorldRange = summary.estimatedRangeKm || Math.round(claimedRange * 0.78);
  const efficiency = summary.avgDistancePerPercent || (realWorldRange / 100);

  // 1. WHY IS RANGE LOWER / EXPLAIN RANGE FLUCTUATION
  if (q.includes('why is my range lower') || q.includes('range lower') || q.includes('range drop') || q.includes('low range')) {
    if (records.length < 2) {
      return {
        id: String(Date.now()),
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `### 🔋 Range Estimate Explanation for **${vehicleName}**\n\nI do not have enough recent performance records to detect an empirical efficiency drop. Currently, your range estimate is calibrated from your vehicle's factory baseline (~**${claimedRange} km**).\n\n* **How to improve accuracy**: Record 3 to 5 real-world drives in **EV Health** so ChargeGoh can track your actual km/% consumption pattern.`,
        metadata: { type: 'intelligence' },
      };
    }

    const effSpread = intel.stabilitySpread;
    return {
      id: String(Date.now()),
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `### 🔍 Range Analysis for **${vehicleName}**\n\n* **Learned Efficiency Spread**: **${effSpread ? `${effSpread.minKmPerPercent}–${effSpread.maxKmPerPercent} km/%` : `${efficiency} km/%`}**\n* **Confidence Level**: **${intel.confidenceScore}** (${intel.confidenceReason})\n\n**Key verified factors affecting your range:**\n1. **Highway vs City Speeds**: Higher speeds exponentially increase aerodynamic drag.\n2. **Auxiliary Power (AC / Climate)**: Running cabin climate draws continuous auxiliary power from your ${batteryCap} kWh pack.\n3. **Safe Buffer**: ChargeGoh applies a 75% safe corridor buffer (~**${intel.safePlanningBufferKm} km**) to prevent low-battery anxiety.`,
      metadata: { type: 'range_calc' },
    };
  }

  // 2. EXPLAIN MY PERFORMANCE / WEEKLY SUMMARY
  if (q.includes('performance') || q.includes('weekly summary') || q.includes('how am i driving') || q.includes('efficiency')) {
    const p7 = intel.analytics7d;
    if (p7.tripsCount === 0) {
      return {
        id: String(Date.now()),
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `### 📊 Performance Summary for **${vehicleName}**\n\nYou haven't logged any trips in the past 7 days. Head over to **EV Health** to record your latest drive distance and starting/ending battery percentages to build your weekly telemetry summary.`,
        metadata: { type: 'intelligence' },
      };
    }

    return {
      id: String(Date.now()),
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `### 📊 Your 7-Day Performance Summary (**${vehicleName}**)\n\n* **Distance Traveled**: **${p7.distanceKm} km** across **${p7.tripsCount} recorded drive${p7.tripsCount === 1 ? '' : 's'}**\n* **Average Efficiency**: **${p7.avgEfficiencyKmPerPercent || '--'} km/%** ${p7.avgEfficiencyWhPerKm ? `(~${p7.avgEfficiencyWhPerKm} Wh/km)` : ''}\n* **Total Battery Consumed**: **${p7.totalBatteryUsedPercent}%**\n* **Efficiency Trend**: ${p7.efficiencyChangePercent !== null ? (p7.efficiencyChangePercent >= 0 ? `📈 +${p7.efficiencyChangePercent}% better than prior period` : `📉 ${p7.efficiencyChangePercent}% vs prior period`) : 'Baseline recording active'}\n* **Best Single Trip**: **${p7.bestTripEfficiencyKmPerPercent || '--'} km/%**`,
      metadata: { type: 'intelligence' },
    };
  }

  // 3. FAST CHARGING TIME QUERY (e.g. 20% to 80% on 50kW or 60kW)
  if (q.includes('how long') || q.includes('charge time') || q.includes('charging time') || q.includes('20% to 80%') || q.includes('fast charge')) {
    let kw = isBike ? 15 : 50;
    if (q.includes('25kw') || q.includes('25 kw')) kw = 25;
    if (q.includes('60kw') || q.includes('60 kw')) kw = 60;
    if (q.includes('100kw') || q.includes('100 kw')) kw = 100;
    if (q.includes('150kw') || q.includes('150 kw')) kw = 150;
    if (q.includes('3.3kw') || q.includes('3.3 kw')) kw = 3.3;
    if (q.includes('7.2kw') || q.includes('7.2 kw')) kw = 7.2;

    const fastCalc = calculateChargingDuration(vehicle, 20, 80, kw);
    const fullCalc = calculateChargingDuration(vehicle, 20, 100, kw);

    return {
      id: String(Date.now()),
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `### ⚡ Charging Duration for **${vehicleName}** (${batteryCap} kWh Pack)\n\nOn a **${kw} kW charger** (Vehicle speed limit: **${fastCalc.effectivePowerKw} kW**):\n\n* **20% → 80% (Fast Phase)**: **~${fastCalc.fastPhaseMinutes} minutes** (${fastCalc.energyNeededKwh} kWh added)\n* **80% → 100% (Taper Phase)**: **~${fullCalc.taperPhaseMinutes} minutes** (BMS steps down current to protect cells)\n* **Total 20% → 100%**: **~${fullCalc.totalMinutes} minutes**\n\n> 💡 **Smart Road-Trip Strategy**: Unplugging at **80%** on highway trips saves substantial travel time!`,
      metadata: {
        type: 'charging_time',
        calculatedValues: { kw, fastMinutes: fastCalc.fastPhaseMinutes, totalMinutes: fullCalc.totalMinutes },
        quickFollowUps: [
          'What is my highway range with AC on?',
          'Can I charge at a hotel 15A socket overnight?',
          'Why does charging slow down after 80%?'
        ]
      }
    };
  }

  // 4. HIGHWAY RANGE & AC IMPACT QUERY
  if (q.includes('highway') || q.includes('speed') || q.includes('ac') || q.includes('climate') || q.includes('100 km/h')) {
    const highwayRange = Math.round(realWorldRange * 0.82);
    const cityRange = Math.round(realWorldRange * 1.05);

    return {
      id: String(Date.now()),
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `### 🛣️ Real-World Highway Estimates for **${vehicleName}**\n\nBased on your **${efficiency} km / 1%** efficiency benchmark (${batteryCap} kWh pack):\n\n1. **City Commute (30–50 km/h, Normal AC)**:\n   * **~${cityRange} km** on a full charge (Max regenerative braking in stop-and-go traffic).\n2. **Highway Cruise (80–90 km/h, Normal AC)**:\n   * **~${highwayRange} km** (Higher aerodynamic drag).\n3. **75% Safe Highway Planning Reserve**:\n   * **~${intel.safePlanningBufferKm} km** safe corridor distance.`,
      metadata: {
        type: 'range_calc',
        quickFollowUps: [
          'How long to charge 20% to 80% on a 50 kW charger?',
          'Can I charge at a hotel 15A socket overnight?',
          'Why is my range lower today?'
        ]
      }
    };
  }

  // 5. HOTEL / 15A SOCKET QUERY
  if (q.includes('hotel') || q.includes('15a') || q.includes('16a') || q.includes('socket') || q.includes('slow charge') || q.includes('home socket')) {
    const socketCalc = calculateDomesticSocketTime(vehicle, 20, 100);

    return {
      id: String(Date.now()),
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `### 🏨 Overnight 15A Socket Charging for **${vehicleName}**\n\n**Yes, absolutely!** You can safely charge your ${isBike ? 'electric scooter' : 'EV'} using your portable OEM cable plugged into any heavy-duty 15A socket.\n\n* **Power Output**: Continuous **~${socketCalc.netPowerKw} kW** (at 230V AC).\n* **20% → 100% Duration**: **~${socketCalc.hours} hours ${socketCalc.minutes > 0 ? `${socketCalc.minutes} mins` : ''}** (${socketCalc.energyNeededKwh} kWh added).\n\n#### 🛡️ Safe 15A Charging Rules:\n1. **Check the socket**: Ensure it is a genuine heavy-duty 15A socket (large 3-pin plug).\n2. **Earthing/Grounding**: Your OEM charger requires proper physical grounding to start current flow.\n3. **Avoid coiled extension cords**: Plug directly or use an industrial-rated 16A extension board.`,
      metadata: {
        type: 'safety',
        quickFollowUps: [
          'What is my highway range with AC on?',
          'How long to charge 20% to 80% on a 50 kW charger?',
          'Why does fast charging slow down after 80%?'
        ]
      }
    };
  }

  // 6. DEFAULT INTELLIGENT EV CONTEXTUAL RESPONSE
  return {
    id: String(Date.now()),
    sender: 'assistant',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    text: `### ⚡ ChargeGoh Smart Copilot for **${vehicleName}**\n\n* **Battery Pack**: ${batteryCap} kWh\n* **Connector Inlets**: ${vehicle?.connectorType || 'CCS2'} (Max ${vehicle?.maxDcKw || 50} kW DC / ${vehicle?.maxAcKw || 7.2} kW AC)\n* **Personalized Range**: ~**${intel.personalizedRangeKm} km** (${intel.confidenceScore} confidence • ${intel.sourceAttribution})\n\nHow can I help optimize your drive today?\n\n1. ⚡ **Charging Times**: Calculate duration on 25 kW, 50 kW, or 60 kW DC stations.\n2. 🛣️ **Highway Range**: Estimate real-world battery drops with AC and speed.\n3. 📊 **Weekly Telemetry**: Review your recent efficiency and consumption trends.\n4. 🔋 **Battery Care**: Science-backed tips to maximize cell longevity.`,
    metadata: {
      type: 'general',
      quickFollowUps: [
        'Why is my range lower today?',
        'Explain my recent performance',
        'How long to charge 20% to 80% on a 50 kW charger?',
        'Can I safely charge at a hotel 15A socket overnight?'
      ]
    }
  };
}
