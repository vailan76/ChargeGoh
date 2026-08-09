# ChargeGoh — The AI-Powered EV Companion Platform

**ChargeGoh** is a personal EV intelligence and charger compatibility platform. It understands your exact vehicle specifications, filters out incompatible plugs automatically, calculates empirical real-world range, and optimizes long-distance journeys.

---

## ⚡ Key Features

* **🚗 Smart Vehicle Intelligence**: Exact inlet specs, battery capacities, and AC/DC charging power ceilings for over 120+ verified cars and electric 2-wheelers.
* **🟢 Automated Charger Compatibility**: Instant compatibility detection across CCS2, Type 2, Ola Hyperchargers, Ather Grid, and domestic sockets.
* **🔋 Smart Charging Planner**: Physics-based duration calculation with lithium-ion BMS saturation taper curves ($>80\%$ SoC).
* **🤖 ChargeGoh AI Assistant**: Grounded personal EV copilot that explains real-world range, compatibility, and charging chemistry without hallucinations.
* **🛣️ Smart EV Trip Planner**: Road-aware corridor routing with accurate highway tortuosity modeling, safe buffer reserves, and recommended charging stops.
* **📊 EV Health & Efficiency Logging**: Calculates empirical $\text{km} / 1\%$ consumption to refine real-world range over time.

---

## 🚀 Getting Started

First, ensure your environment variables are configured in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPEN_CHARGE_MAP_API_KEY=your-ocm-key
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 🛠️ Production Build

```bash
npm run build
```
