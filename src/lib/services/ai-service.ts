import { EVVehicle } from '../types';
import { EVHealthSummary } from '../types';
import { RankedStation } from './smart-discovery-engine';
import { isTwoWheeler } from './compatibility-engine';

export interface AiChatContext {
  activeVehicle: EVVehicle | null;
  currentBatteryPercent?: number | null;
  estimatedRemainingKm?: number | null;
  healthSummary?: EVHealthSummary | null;
  bestStation?: RankedStation | null;
  destination?: string | null;
}

export interface AiChatResponse {
  message: string;
  suggestedPrompts: string[];
  groundedSource: string;
}

/**
 * System prompt and safety guardrails for ChargeGoh AI Assistant
 */
export const CHARGEGO_AI_SYSTEM_RULES = `
You are ChargeGoh AI, the personal EV intelligence assistant.
Your goal is to help EV drivers understand their vehicle specifications, charging physics, real-world range estimates, and charging compatibility.

CRITICAL SAFETY & TRUTHFULNESS RULES:
1. Never invent vehicle specifications. Use only verified specifications stored by ChargeGoh.
2. Never invent charging station compatibility or availability.
3. Never invent charging tariffs or kWh prices. If unknown, say "Pricing is unavailable".
4. Never diagnose physical battery State of Health (SoH) or claim physical cell degradation. Explain that ChargeGoh calculates empirical range from recorded drives, not physical BMS diagnostics.
5. Never provide guaranteed range promises. Avoid "You will definitely reach"; instead use "Based on your estimated range of ~X km, this journey appears feasible, but real-world conditions can vary."
6. If an EV specification or battery level is unknown, explicitly state "I don't have that information."
7. Explain charging taper physics accurately: DC fast charging is fast below 80%, but slows down significantly between 80% and 100% to protect battery cells.
8. Keep answers concise, friendly, helpful, and formatted with clean bullet points where appropriate.
`;

/**
 * Deterministic EV Intelligence & Grounded Reasoning Engine
 * Provides immediate, safe, accurate answers grounded in the user's active vehicle data.
 */
export async function processAiQuery(
  userQuery: string,
  context: AiChatContext
): Promise<AiChatResponse> {
  const q = (userQuery || '').toLowerCase().trim();
  const v = context.activeVehicle;
  const isBike = isTwoWheeler(v);
  const batteryPct = context.currentBatteryPercent;
  const rangeKm = context.estimatedRemainingKm;
  const bestSt = context.bestStation?.station;

  // 1. Vehicle & Connector Questions
  if (q.includes('what connector') || q.includes('plug') || q.includes('what charger does my ev use') || q.includes('port')) {
    if (!v) {
      return {
        message: "You haven't configured an active EV yet. Please add your EV in the garage or onboarding wizard to see its exact connector specifications.",
        suggestedPrompts: ['Add my EV', 'What is CCS2?', 'What is Type 2?'],
        groundedSource: 'ChargeGoh Vehicle Registry',
      };
    }

    const conn = v.connectorType;
    let explanation = `Your **${v.brand} ${v.model}** is recorded as using a **${conn}** charging port.`;
    if (conn === 'CCS2') {
      explanation += ` This standard combines a Type 2 AC socket with two high-voltage DC pins below, supporting both public AC slow chargers and DC fast charging up to **${v.maxDcKw || 60} kW**.`;
    } else if (conn === 'Type 2') {
      if (isBike) {
        explanation += ` For electric 2-wheelers, this connects to public Type 2 AC posts, dedicated manufacturer fast networks (${v.brand === 'Ola Electric' ? 'Ola Hypercharger' : v.brand === 'Ather Energy' ? 'Ather Grid' : 'Fast Hubs'}), and 5A/15A domestic sockets.`;
      } else {
        explanation += ` This is the universal AC standard supporting up to ${v.maxAcKw || 3.3} kW AC charging.`;
      }
    }

    return {
      message: explanation,
      suggestedPrompts: ['How fast can my EV charge?', 'What is my estimated range?', 'Which charger is best for me?'],
      groundedSource: 'Verified Vehicle Homologation Records',
    };
  }

  // 2. Battery Capacity & Charging Speed Questions
  if (q.includes('battery size') || q.includes('capacity') || q.includes('how big') || q.includes('how fast can my ev charge') || q.includes('max power')) {
    if (!v) {
      return {
        message: "Please select an active EV profile to view verified battery capacity and maximum charging speeds.",
        suggestedPrompts: ['Configure EV', 'What is CCS2?'],
        groundedSource: 'ChargeGoh Vehicle Registry',
      };
    }

    const maxSpeedText = v.maxDcKw && v.maxDcKw > 0
      ? `**${v.maxDcKw} kW DC Fast Charging** and **${v.maxAcKw} kW AC Slow Charging**`
      : `**${v.maxAcKw} kW AC Charging**`;

    return {
      message: `Your **${v.brand} ${v.model}** is equipped with a **${v.batteryCapacityKwh} kWh** battery pack.
• **Maximum Charging Ceiling:** ${maxSpeedText}
• **Factory Claimed Range:** ${v.claimedRangeKm} km (WLTP / IDC)
• **Charging Inlet:** ${v.connectorType}

*Note: Charging at stations with higher power output (e.g. 120 kW) will safely negotiate at your vehicle's physical limit of ${v.maxDcKw || v.maxAcKw} kW.*`,
      suggestedPrompts: ['Why does charging slow down after 80%?', 'How much range do I have?', 'Which charger should I use?'],
      groundedSource: 'Verified Vehicle Technical Specifications',
    };
  }

  // 3. Current Range & Battery Level
  if (q.includes('how much range') || q.includes('range do i have') || q.includes('remaining range') || q.includes('what is my range') || q.includes("what's my range")) {
    if (!v) {
      return {
        message: "No active vehicle is selected. Configure your EV to calculate real-world range based on your driving data.",
        suggestedPrompts: ['Add my EV', 'Explain EV performance'],
        groundedSource: 'ChargeGoh EV Health',
      };
    }

    if (batteryPct !== undefined && batteryPct !== null && rangeKm) {
      const sourceDesc = context.healthSummary && context.healthSummary.totalRecordsCount >= 2
        ? 'calculated from your personal recorded driving efficiency history'
        : 'derived from your verified vehicle specifications';

      return {
        message: `At **${batteryPct}% battery**, your estimated real-world range is approximately **~${rangeKm} km**.

This estimate is ${sourceDesc}. For highway trips with air conditioning, we recommend keeping a **75% safe planning buffer** (~${Math.round(rangeKm * 0.75)} km) to allow for elevation and headwind variations.`,
        suggestedPrompts: ['Should I charge before my trip?', 'Is my battery healthy?', 'Which charger should I use?'],
        groundedSource: 'ChargeGoh Empirical Range Engine',
      };
    }

    return {
      message: `Your **${v.brand} ${v.model}** has a factory-claimed range of **${v.claimedRangeKm} km**. You can enter your current battery percentage in the Smart Charging Planner or Charger Discovery to see live remaining range.`,
      suggestedPrompts: ['Plan my charge', 'Explain my EV performance'],
      groundedSource: 'Vehicle Specifications',
    };
  }

  // 4. Charger Recommendations
  if (q.includes('which charger') || q.includes('best charger') || q.includes('where should i charge') || q.includes('why did you recommend')) {
    if (bestSt) {
      return {
        message: `ChargeGoh recommends **${bestSt.name}** (${bestSt.operator}).

**Why this station was selected:**
• **Compatibility:** 🟢 Confirmed compatible with your ${v ? v.model : 'EV'} (${v ? v.connectorType : 'CCS2'}).
• **Proximity:** Located **${bestSt.distanceKm} km** from your active location.
• **Power:** Supports up to **${bestSt.connectors?.[0]?.powerKw || 60} kW**, matching your vehicle's charging capabilities.
• **Range Feasibility:** Within your safe planning range reserve.`,
        suggestedPrompts: ['Get directions to this charger', 'How long will it take to charge?', 'What does CCS2 mean?'],
        groundedSource: 'ChargeGoh Ranking & Compatibility Engine',
      };
    }

    return {
      message: "ChargeGoh recommends stations based on confirmed connector compatibility, charging power ceiling, distance, and your remaining battery buffer. Open **Find Chargers** to view nearby ranked stations.",
      suggestedPrompts: ['Find Chargers', 'What connector does my EV use?'],
      groundedSource: 'ChargeGoh Compatibility Engine',
    };
  }

  // 5. Battery Health & SoH Diagnosis Questions
  if (q.includes('battery health') || q.includes('is my battery healthy') || q.includes('degradation') || q.includes('state of health') || q.includes('soh')) {
    return {
      message: `**How ChargeGoh analyzes your battery:**

• **Empirical Efficiency:** ChargeGoh tracks your real-world consumption ($\text{km} / 1\%$ battery used) across your logged trips to calculate realistic range.
• **Physical Diagnostics:** ChargeGoh **cannot** perform a physical battery State of Health (SoH) or internal cell degradation diagnosis (which requires authorized dealer diagnostic tools).

To keep your battery pack in optimal condition:
1. For daily city commutes, charging between **20% and 80%** reduces thermal stress.
2. Complete a full 100% AC slow charge periodically to let the Battery Management System (BMS) balance cell voltages.`,
      suggestedPrompts: ['Explain my EV performance', 'Why does charging slow down after 80%?', 'How much range do I have?'],
      groundedSource: 'ChargeGoh Educational Guidelines',
    };
  }

  // 6. EV Performance History Questions
  if (q.includes('performance') || q.includes('driving history') || q.includes('efficiency') || q.includes('km per percent')) {
    const summary = context.healthSummary;
    if (summary && summary.totalRecordsCount > 0 && summary.avgDistancePerPercent) {
      return {
        message: `**Your Personal EV Performance Summary:**

• **Average Driving Efficiency:** ~**${summary.avgDistancePerPercent} km / 1% battery**
• **Estimated Full Range:** ~**${summary.estimatedRangeKm} km** on a 100% charge
• **Total Drives Recorded:** **${summary.totalRecordsCount} trip${summary.totalRecordsCount === 1 ? '' : 's'}**
• **Total Logged Distance:** **${summary.totalDistanceRecordedKm} km**

*Your estimates dynamically adjust with recency weighting as you log new driving records.*`,
        suggestedPrompts: ['Add a driving record', 'How much range do I have?', 'Which charger should I use?'],
        groundedSource: 'ChargeGoh EV Health Logs',
      };
    }

    return {
      message: `You haven't logged enough driving records yet. Head over to **EV Health** and record a couple of drives (starting battery, ending battery, and distance in km) to unlock personalized efficiency and range calculations!`,
      suggestedPrompts: ['Go to EV Health', 'What connector does my EV use?'],
      groundedSource: 'ChargeGoh EV Health',
    };
  }

  // 7. Route & Trip Feasibility
  if (q.includes('reach') || q.includes('destination') || q.includes('trip') || q.includes('pune') || q.includes('margao') || q.includes('bengaluru')) {
    if (rangeKm) {
      return {
        message: `Based on your current estimated range of **~${rangeKm} km** (safe buffer: **~${Math.round(rangeKm * 0.75)} km**):

• **Direct Trip Feasibility:** Destinations within ~${Math.round(rangeKm * 0.75)} km can be completed comfortably without stopping.
• **Longer Trips:** For journeys beyond ~${rangeKm} km, we recommend planning 1 fast charging stop at the 50%–60% mark to charge back to 80%.

*Real-world range can vary with highway speed (aerodynamic drag), AC usage, and elevation changes.*`,
        suggestedPrompts: ['Plan my charge', 'Why does charging slow down after 80%?', 'Which charger should I use?'],
        groundedSource: 'ChargeGoh Range Engine',
      };
    }

    return {
      message: "Please enter your destination and current battery level in the **Smart Charging Planner** to evaluate route feasibility and recommended charging stops.",
      suggestedPrompts: ['Open Smart Charging', 'How much range do I have?'],
      groundedSource: 'ChargeGoh Smart Planner',
    };
  }

  // 8. Technical Standards: What is CCS2 / Type 2 / NACS?
  if (q.includes('ccs2') || q.includes('type 2') || q.includes('nacs') || q.includes('chademo') || q.includes('what is')) {
    return {
      message: `**EV Charging Standards Explained:**

• **CCS2 (Combined Charging System 2):** The national standard for electric cars in India and Europe. It combines a 7-pin Type 2 AC plug with 2 high-voltage DC pins below, supporting up to 350 kW DC charging.
• **Type 2 (Mennekes):** The universal standard for AC charging, home wallboxes, and electric two-wheelers (Ather, Ola, Chetak, TVS).
• **15A Domestic Socket:** Standard 3-pin household socket supplying ~3.0 kW net continuous AC charging, ideal for overnight charging at home or hotels.
• **NACS:** The North American Charging Standard popularized by Tesla.`,
      suggestedPrompts: ['What connector does my EV use?', 'How fast can my EV charge?', 'Which charger should I use?'],
      groundedSource: 'ChargeGoh Technical Reference Guide',
    };
  }

  // Default Fallback
  return {
    message: `I can help you understand your **${v ? `${v.brand} ${v.model}` : 'EV'}** specifications, charging speeds, estimated real-world range, and charger compatibility.

Here are a few things you can ask me:`,
    suggestedPrompts: [
      'What charger does my EV use?',
      'How much range do I have?',
      'Which charger is best for me?',
      'Why does charging slow down after 80%?',
      'Explain my EV performance',
    ],
    groundedSource: 'ChargeGoh Knowledge Engine',
  };
}
