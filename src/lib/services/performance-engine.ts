import {
  EVPerformanceRecord,
  EVHealthSummary,
  WeeklyEVCheckInSummary,
  PerformanceTrendType,
} from '../types';

export interface PerformanceCalculationResult {
  isValid: boolean;
  errorMessage?: string;
  batteryUsedPercent: number;
  distanceKm: number;
  distancePerPercent: number;
  estimatedFullRangeKm: number;
  isOutlier: boolean;
  outlierReason?: string;
}

/**
 * Validates and calculates driving performance metrics for a single drive record
 */
export function calculatePerformance(
  startBattery: number,
  endBattery: number,
  distanceKm: number
): PerformanceCalculationResult {
  // 1. Validation checks
  if (isNaN(startBattery) || isNaN(endBattery) || isNaN(distanceKm)) {
    return {
      isValid: false,
      errorMessage: 'Please enter valid numerical values.',
      batteryUsedPercent: 0,
      distanceKm: 0,
      distancePerPercent: 0,
      estimatedFullRangeKm: 0,
      isOutlier: false,
    };
  }

  if (startBattery < 0 || startBattery > 100 || endBattery < 0 || endBattery > 100) {
    return {
      isValid: false,
      errorMessage: 'Battery percentages must be between 0% and 100%.',
      batteryUsedPercent: 0,
      distanceKm: 0,
      distancePerPercent: 0,
      estimatedFullRangeKm: 0,
      isOutlier: false,
    };
  }

  if (startBattery <= endBattery) {
    return {
      isValid: false,
      errorMessage: 'Starting battery percentage must be greater than ending battery percentage for a driving record.',
      batteryUsedPercent: 0,
      distanceKm: 0,
      distancePerPercent: 0,
      estimatedFullRangeKm: 0,
      isOutlier: false,
    };
  }

  if (distanceKm <= 0) {
    return {
      isValid: false,
      errorMessage: 'Distance travelled must be greater than 0 km.',
      batteryUsedPercent: 0,
      distanceKm: 0,
      distancePerPercent: 0,
      estimatedFullRangeKm: 0,
      isOutlier: false,
    };
  }

  // 2. Core calculations
  const batteryUsedPercent = Math.round((startBattery - endBattery) * 10) / 10;
  const distancePerPercent = Math.round((distanceKm / batteryUsedPercent) * 100) / 100;
  const estimatedFullRangeKm = Math.round(distancePerPercent * 100);

  // 3. Outlier check (e.g. extreme readings: > 8 km/% or < 0.4 km/%)
  let isOutlier = false;
  let outlierReason: string | undefined;

  if (distancePerPercent > 8.0) {
    isOutlier = true;
    outlierReason = 'Unusually high efficiency reading (>8 km/%). Kept in history but excluded from primary weighted estimate.';
  } else if (distancePerPercent < 0.3) {
    isOutlier = true;
    outlierReason = 'Unusually heavy consumption reading (<0.3 km/%).';
  }

  return {
    isValid: true,
    batteryUsedPercent,
    distanceKm,
    distancePerPercent,
    estimatedFullRangeKm,
    isOutlier,
    outlierReason,
  };
}

/**
 * Calculates weighted average real-world range based on user's recent valid records
 */
export function calculateEstimatedRange(records: EVPerformanceRecord[]): {
  estimatedRangeKm: number | null;
  avgDistancePerPercent: number | null;
  validCount: number;
} {
  const validRecords = records.filter((r) => !r.isOutlier);

  if (validRecords.length < 2) {
    return {
      estimatedRangeKm: null,
      avgDistancePerPercent: null,
      validCount: validRecords.length,
    };
  }

  // Sort by date descending (most recent first)
  const sorted = [...validRecords].sort(
    (a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()
  );

  // Apply decay weights: recent records carry higher relevance
  let totalWeightedEfficiency = 0;
  let totalWeights = 0;

  sorted.forEach((rec, idx) => {
    // Weight: 1.5 for the latest 3, 1.2 for next 3, 1.0 for older
    const weight = idx < 3 ? 1.5 : idx < 6 ? 1.2 : 1.0;
    totalWeightedEfficiency += rec.distancePerPercent * weight;
    totalWeights += weight;
  });

  const avgDistancePerPercent = Math.round((totalWeightedEfficiency / totalWeights) * 100) / 100;
  const estimatedRangeKm = Math.round(avgDistancePerPercent * 100);

  return {
    estimatedRangeKm,
    avgDistancePerPercent,
    validCount: validRecords.length,
  };
}

/**
 * Calculates personal performance trend (improving, stable, decreasing)
 */
export function calculatePerformanceTrend(records: EVPerformanceRecord[]): PerformanceTrendType {
  const validRecords = records.filter((r) => !r.isOutlier);

  if (validRecords.length < 3) {
    return 'insufficient_data';
  }

  const sorted = [...validRecords].sort(
    (a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()
  );

  // Compare recent 2-3 drives vs older drives
  const recentDrives = sorted.slice(0, 3);
  const olderDrives = sorted.slice(3, 8);

  if (olderDrives.length === 0) return 'stable';

  const recentAvg =
    recentDrives.reduce((acc, r) => acc + r.distancePerPercent, 0) / recentDrives.length;
  const olderAvg =
    olderDrives.reduce((acc, r) => acc + r.distancePerPercent, 0) / olderDrives.length;

  const diffPercent = ((recentAvg - olderAvg) / olderAvg) * 100;

  if (diffPercent > 5) return 'improving';
  if (diffPercent < -5) return 'decreasing';
  return 'stable';
}

/**
 * Estimates remaining driving distance given current battery %
 */
export function estimateRemainingRange(
  currentBatteryPercent: number,
  records: EVPerformanceRecord[]
): number | null {
  const { avgDistancePerPercent } = calculateEstimatedRange(records);
  if (!avgDistancePerPercent || isNaN(currentBatteryPercent) || currentBatteryPercent <= 0) {
    return null;
  }

  return Math.round(currentBatteryPercent * avgDistancePerPercent);
}

/**
 * Computes weekly EV check-in summary statistics
 */
export function calculateWeeklySummary(records: EVPerformanceRecord[]): WeeklyEVCheckInSummary {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const thisWeekRecords = records.filter((r) => new Date(r.recordDate) >= sevenDaysAgo);

  if (thisWeekRecords.length === 0) {
    return {
      weekDistanceKm: 0,
      tripsCount: 0,
      avgBatteryUsagePercent: 0,
      avgDistancePerPercent: 0,
      estimatedRangeKm: null,
    };
  }

  const totalDistance = thisWeekRecords.reduce((acc, r) => acc + r.distanceKm, 0);
  const totalBatteryUsed = thisWeekRecords.reduce((acc, r) => acc + r.batteryUsedPercent, 0);
  const avgUsage = Math.round((totalBatteryUsed / thisWeekRecords.length) * 10) / 10;
  const avgEfficiency =
    totalBatteryUsed > 0 ? Math.round((totalDistance / totalBatteryUsed) * 100) / 100 : 0;

  return {
    weekDistanceKm: Math.round(totalDistance * 10) / 10,
    tripsCount: thisWeekRecords.length,
    avgBatteryUsagePercent: avgUsage,
    avgDistancePerPercent: avgEfficiency,
    estimatedRangeKm: avgEfficiency > 0 ? Math.round(avgEfficiency * 100) : null,
  };
}

/**
 * Builds the complete EV Health Summary model
 */
export function buildEVHealthSummary(records: EVPerformanceRecord[]): EVHealthSummary {
  const { estimatedRangeKm, avgDistancePerPercent, validCount } = calculateEstimatedRange(records);
  const trend = calculatePerformanceTrend(records);

  const totalDistance = records.reduce((acc, r) => acc + r.distanceKm, 0);

  const sorted = [...records].sort(
    (a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()
  );

  const latestRecord = sorted.length > 0 ? sorted[0] : null;

  return {
    estimatedRangeKm,
    totalDistanceRecordedKm: Math.round(totalDistance * 10) / 10,
    totalRecordsCount: records.length,
    avgDistancePerPercent,
    recentBatteryUsedPercent: latestRecord ? latestRecord.batteryUsedPercent : null,
    recentDistanceKm: latestRecord ? latestRecord.distanceKm : null,
    trend,
    confidenceScore:
      validCount >= 5 ? 'High' : validCount >= 2 ? 'Moderate' : 'Building Estimate',
  };
}
