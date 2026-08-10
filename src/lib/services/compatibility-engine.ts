import { EVVehicle, ConnectorType } from '../types';
import { NormalizedStation, CompatibilityResult, StationConnector } from '../types/charging';

/**
 * Robust Two-Wheeler detector checking both category and manufacturer/model database presets
 */
export function isTwoWheeler(vehicle: EVVehicle | null): boolean {
  if (!vehicle) return false;
  if (vehicle.category === 'two_wheeler') return true;
  const text = `${vehicle.brand} ${vehicle.model} ${vehicle.variant}`.toLowerCase();
  return (
    text.includes('ola') ||
    text.includes('ather') ||
    text.includes('chetak') ||
    text.includes('tvs') ||
    text.includes('iqube') ||
    text.includes('vida') ||
    text.includes('revolt') ||
    text.includes('ultraviolette') ||
    text.includes('scooter') ||
    text.includes('bike') ||
    text.includes('hero electric') ||
    text.includes('ampere') ||
    text.includes('simple') ||
    text.includes('river') ||
    text.includes('matter') ||
    text.includes('oben')
  );
}

/**
 * ChargeGo Vehicle-Aware & Network-Aware Compatibility Engine
 *
 * Evaluates compatibility using:
 * 1. Vehicle category (car vs two-wheeler)
 * 2. Vehicle manufacturer & model
 * 3. Charging network & operator metadata
 * 4. Charger type & current (AC vs DC)
 * 5. Connector standard & power ceiling (kW)
 * 6. Known OEM network restrictions
 *
 * Never assumes Type 2 or CCS2 is universally compatible with every vehicle.
 */
export function checkChargerCompatibility(
  vehicle: EVVehicle | null,
  station: NormalizedStation
): CompatibilityResult {
  // If user has not configured any EV
  if (!vehicle) {
    return {
      status: 'unknown',
      confidence: 'UNKNOWN',
      reason: 'No EV profile configured. Add your EV to evaluate personalized compatibility.',
      isOptimalSpeed: false,
    };
  }

  const isBike = isTwoWheeler(vehicle);
  const stationConnectors: StationConnector[] = station.connectors || [];
  const operatorLower = (station.operator || '').toLowerCase();
  const stationNameLower = (station.name || '').toLowerCase();
  const addressLower = (station.address || '').toLowerCase();

  const isOlaStation =
    operatorLower.includes('ola') ||
    stationNameLower.includes('ola') ||
    stationNameLower.includes('hypercharger');

  const isAtherStation =
    operatorLower.includes('ather') ||
    stationNameLower.includes('ather') ||
    (stationNameLower.includes('grid') && !stationNameLower.includes('power grid'));

  const isVidaStation =
    operatorLower.includes('vida') ||
    stationNameLower.includes('vida') ||
    stationNameLower.includes('hero');

  // =========================================================================
  // 1. ELECTRIC TWO-WHEELERS (SCOOTERS & MOTORCYCLES)
  // =========================================================================
  if (isBike) {
    const brandLower = (vehicle.brand || '').toLowerCase();
    const modelLower = (vehicle.model || '').toLowerCase();

    // Check if station is a dedicated high-voltage Car-only DC station (CCS2 / CHAdeMO / GB/T DC with no AC plug)
    const hasOnlyCarHighVoltageDC =
      stationConnectors.length > 0 &&
      stationConnectors.every(
        (c: StationConnector) =>
          (c.type === 'CCS2' || c.type === 'CHAdeMO' || c.type === 'NACS' || (c.type === 'GB/T' && c.currentType === 'DC')) &&
          c.powerKw >= 25
      );

    if (hasOnlyCarHighVoltageDC && !isOlaStation && !isAtherStation && !isVidaStation) {
      return {
        status: 'incompatible',
        confidence: 'INCOMPATIBLE',
        reason: 'High-voltage car-only DC fast charger (CCS2/CHAdeMO). Not compatible with electric two-wheelers.',
        isOptimalSpeed: false,
      };
    }

    // A. OLA ELECTRIC (S1 Pro, S1 Air, S1 X, Roadster)
    if (brandLower.includes('ola')) {
      if (isOlaStation) {
        return {
          status: 'compatible',
          confidence: 'CONFIRMED',
          reason: `Verified compatibility on the Ola Hypercharger Network for your ${vehicle.brand} ${vehicle.model}.`,
          matchedConnector: 'Type 2',
          maxSupportedPowerKw: vehicle.maxDcKw || 15,
          isOptimalSpeed: true,
          chargingNetworkName: 'Ola Hypercharger Network',
        };
      }

      // Incompatible with rival proprietary network (Ather Grid)
      if (isAtherStation) {
        return {
          status: 'incompatible',
          confidence: 'INCOMPATIBLE',
          reason: 'Ather Grid proprietary charging network. Restricted to Ather electric scooters.',
          isOptimalSpeed: false,
          chargingNetworkName: 'Ather Grid',
        };
      }

      // Check standard 5A / 15A Domestic Socket or Bharat AC001 (<= 3.3 kW)
      const hasStandardDomesticSocket = stationConnectors.some(
        (c: StationConnector) =>
          c.powerKw <= 3.3 ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('domestic')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('15a')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('3-pin')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('bharat'))
      );

      if (hasStandardDomesticSocket) {
        return {
          status: 'compatible',
          confidence: 'CONFIRMED',
          reason: `Standard AC socket compatible with your ${vehicle.brand} portable charger.`,
          matchedConnector: 'Type 2',
          maxSupportedPowerKw: vehicle.maxAcKw || 3.3,
          isOptimalSpeed: false,
        };
      }

      // Generic Type 2 AC without confirmed Ola dock adapter -> UNCERTAIN
      const hasGenericType2 = stationConnectors.some(
        (c: StationConnector) => c.type === 'Type 2' || c.currentType === 'AC'
      );
      if (hasGenericType2) {
        return {
          status: 'unknown',
          confidence: 'UNKNOWN',
          reason: 'Station provides Type 2 AC, but compatibility with your Ola S1 portable adapter could not be verified from operator data.',
          matchedConnector: 'Type 2',
          isOptimalSpeed: false,
        };
      }

      return {
        status: 'unknown',
        confidence: 'UNKNOWN',
        reason: 'Charging network protocol could not be confirmed for your Ola scooter.',
        isOptimalSpeed: false,
      };
    }

    // B. ATHER ENERGY (450X, 450S, Rizta, 450 Apex)
    if (brandLower.includes('ather')) {
      if (isAtherStation) {
        return {
          status: 'compatible',
          confidence: 'CONFIRMED',
          reason: `Ather Grid fast charging network confirmed for your ${vehicle.brand} ${vehicle.model}.`,
          matchedConnector: 'Type 2',
          maxSupportedPowerKw: 15,
          isOptimalSpeed: true,
          chargingNetworkName: 'Ather Grid Fast Network',
        };
      }

      // Incompatible with rival proprietary network (Ola Hypercharger)
      if (isOlaStation) {
        return {
          status: 'incompatible',
          confidence: 'INCOMPATIBLE',
          reason: 'Ola Hypercharger dedicated network. Not compatible with Ather electric scooters.',
          isOptimalSpeed: false,
          chargingNetworkName: 'Ola Hypercharger',
        };
      }

      // Standard Domestic 15A socket or Bharat AC001
      const hasStandardDomesticSocket = stationConnectors.some(
        (c: StationConnector) =>
          c.powerKw <= 3.3 ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('domestic')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('15a')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('3-pin')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('bharat'))
      );

      if (hasStandardDomesticSocket) {
        return {
          status: 'compatible',
          confidence: 'CONFIRMED',
          reason: `Standard AC portable charging supported for your ${vehicle.brand} with portable cable.`,
          matchedConnector: 'Type 2',
          maxSupportedPowerKw: vehicle.maxAcKw || 3.3,
          isOptimalSpeed: false,
        };
      }

      // Generic Type 2 AC without Ather Dot verification -> UNCERTAIN
      const hasGenericType2 = stationConnectors.some(
        (c: StationConnector) => c.type === 'Type 2' || c.currentType === 'AC'
      );
      if (hasGenericType2) {
        return {
          status: 'unknown',
          confidence: 'UNKNOWN',
          reason: 'Station supports Type 2 AC, but compatibility with your specific Ather connector could not be verified from operator data.',
          matchedConnector: 'Type 2',
          isOptimalSpeed: false,
        };
      }

      return {
        status: 'unknown',
        confidence: 'UNKNOWN',
        reason: 'Station network protocol could not be verified for your Ather scooter.',
        isOptimalSpeed: false,
      };
    }

    // C. BAJAJ CHETAK & TVS IQUBE
    if (brandLower.includes('bajaj') || brandLower.includes('chetak') || brandLower.includes('tvs')) {
      if (isOlaStation || isAtherStation) {
        return {
          status: 'incompatible',
          confidence: 'INCOMPATIBLE',
          reason: 'Proprietary electric scooter charging network. Restricted to manufacturer vehicles.',
          isOptimalSpeed: false,
        };
      }

      const hasStandardDomesticSocket = stationConnectors.some(
        (c: StationConnector) =>
          c.powerKw <= 3.3 ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('domestic')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('15a')) ||
          (c.rawTypeName && c.rawTypeName.toLowerCase().includes('3-pin'))
      );

      if (hasStandardDomesticSocket) {
        return {
          status: 'compatible',
          confidence: 'CONFIRMED',
          reason: `Compatible standard AC charging plug supported for your ${vehicle.brand} ${vehicle.model}.`,
          matchedConnector: 'Type 2',
          maxSupportedPowerKw: vehicle.maxAcKw || 3.3,
          isOptimalSpeed: true,
        };
      }

      const hasGenericType2 = stationConnectors.some(
        (c: StationConnector) => c.type === 'Type 2' || c.currentType === 'AC'
      );
      if (hasGenericType2) {
        return {
          status: 'unknown',
          confidence: 'UNKNOWN',
          reason: `Station supports Type 2, but compatibility with your ${vehicle.brand} ${vehicle.model} requires a verified adapter socket.`,
          isOptimalSpeed: false,
        };
      }

      return {
        status: 'unknown',
        confidence: 'UNKNOWN',
        reason: 'Public AC socket availability could not be verified from station records.',
        isOptimalSpeed: false,
      };
    }

    // D. HERO VIDA
    if (brandLower.includes('vida')) {
      if (isVidaStation) {
        return {
          status: 'compatible',
          confidence: 'CONFIRMED',
          reason: 'Hero Vida Fast Hub network verified for your Vida scooter.',
          matchedConnector: 'Type 2',
          maxSupportedPowerKw: 15,
          isOptimalSpeed: true,
          chargingNetworkName: 'Vida Fast Hub',
        };
      }

      if (isOlaStation || isAtherStation) {
        return {
          status: 'incompatible',
          confidence: 'INCOMPATIBLE',
          reason: 'Proprietary charging network. Not accessible for Vida scooters.',
          isOptimalSpeed: false,
        };
      }
    }

    // E. OTHER TWO-WHEELERS (Ultraviolette, Revolt, Simple Energy, River, etc.)
    const hasUniversalAC = stationConnectors.some(
      (c: StationConnector) => (c.type === 'Type 2' || c.currentType === 'AC') && c.powerKw <= 22
    );

    if (hasUniversalAC) {
      return {
        status: 'unknown',
        confidence: 'UNKNOWN',
        reason: `Station provides AC charging, but compatibility with your ${vehicle.brand} ${vehicle.model} could not be confirmed.`,
        isOptimalSpeed: false,
      };
    }

    return {
      status: 'unknown',
      confidence: 'UNKNOWN',
      reason: 'Two-wheeler charging compatibility uncertain from operator records.',
      isOptimalSpeed: false,
    };
  }

  // =========================================================================
  // 2. ELECTRIC CARS (4-WHEELERS)
  // =========================================================================

  // Cars cannot use proprietary two-wheeler networks
  if (isOlaStation || isAtherStation || isVidaStation) {
    return {
      status: 'incompatible',
      confidence: 'INCOMPATIBLE',
      reason: 'Dedicated electric two-wheeler charging station. Not compatible with electric cars.',
      isOptimalSpeed: false,
    };
  }

  const vehicleConnector = vehicle.connectorType || 'CCS2';

  // 1. Exact Match on CCS2 (Car DC Fast)
  const ccs2Connector = stationConnectors.find((c: StationConnector) => c.type === 'CCS2' && c.powerKw > 0);
  if (vehicleConnector === 'CCS2' && ccs2Connector) {
    const powerKw = ccs2Connector.powerKw || 50;
    const isOptimal = powerKw >= (vehicle.maxDcKw || 50) * 0.7;

    return {
      status: 'compatible',
      confidence: 'CONFIRMED',
      reason: `CCS2 connector supported by your ${vehicle.brand} ${vehicle.model} (${powerKw} kW DC Fast).`,
      matchedConnector: 'CCS2',
      maxSupportedPowerKw: Math.min(powerKw, vehicle.maxDcKw || 120),
      isOptimalSpeed: isOptimal,
    };
  }

  // 2. Fallback on Type 2 AC for CCS2 Cars (e.g. Tata Nexon EV, MG ZS EV)
  if (vehicleConnector === 'CCS2') {
    const type2AC = stationConnectors.find(
      (c: StationConnector) => (c.type === 'Type 2' || (c.currentType === 'AC' && c.powerKw <= 22)) && c.powerKw > 0
    );
    if (type2AC) {
      const powerKw = type2AC.powerKw || 7.2;
      return {
        status: 'compatible',
        confidence: 'CONFIRMED',
        reason: `Type 2 AC slow/destination charging supported on your CCS2 port (up to ${vehicle.maxAcKw || 7.2} kW).`,
        matchedConnector: 'Type 2',
        maxSupportedPowerKw: Math.min(powerKw, vehicle.maxAcKw || 7.2),
        isOptimalSpeed: false,
      };
    }
  }

  // 3. Cars with Type 2 AC only (e.g. Mahindra eVerito or AC-only imported cars)
  if (vehicleConnector === 'Type 2') {
    const type2Match = stationConnectors.find(
      (c: StationConnector) => c.type === 'Type 2' || c.currentType === 'AC'
    );
    if (type2Match) {
      return {
        status: 'compatible',
        confidence: 'CONFIRMED',
        reason: `Type 2 AC charging supported by your ${vehicle.brand} ${vehicle.model}.`,
        matchedConnector: 'Type 2',
        maxSupportedPowerKw: Math.min(type2Match.powerKw || 7.2, vehicle.maxAcKw || 7.2),
        isOptimalSpeed: true,
      };
    }

    if (stationConnectors.length > 0 && stationConnectors.every((c: StationConnector) => c.currentType === 'DC')) {
      return {
        status: 'incompatible',
        confidence: 'INCOMPATIBLE',
        reason: `Station provides DC fast charging only. Your ${vehicle.model} uses AC Type 2 charging.`,
        isOptimalSpeed: false,
      };
    }
  }

  // 4. Incompatible Mismatches (e.g. CHAdeMO only or GB/T only on a CCS2 car)
  if (stationConnectors.length > 0) {
    const typesList = Array.from(new Set(stationConnectors.map((c: StationConnector) => c.type))).join(', ');
    const hasOnlyCHAdeMOorGBT = stationConnectors.every(
      (c: StationConnector) => c.type === 'CHAdeMO' || c.type === 'GB/T'
    );

    if (hasOnlyCHAdeMOorGBT) {
      return {
        status: 'incompatible',
        confidence: 'INCOMPATIBLE',
        reason: `Station only offers ${typesList}, which does not match your ${vehicle.brand} ${vehicle.model} (requires ${vehicleConnector}).`,
        isOptimalSpeed: false,
      };
    }

    return {
      status: 'incompatible',
      confidence: 'INCOMPATIBLE',
      reason: `Station connectors (${typesList}) do not match your vehicle's ${vehicleConnector} port.`,
      isOptimalSpeed: false,
    };
  }

  // 5. Incomplete / unverified station data
  return {
    status: 'unknown',
    confidence: 'UNKNOWN',
    reason: 'Station metadata is incomplete. Could not verify connector specifications.',
    isOptimalSpeed: false,
  };
}
