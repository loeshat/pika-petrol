/**
 * Analytics hooks — derive consumption and cost metrics from fill-up data.
 * All heavy computation happens in useMemo; raw DB queries are cached by TanStack Query.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/db/client';
import { fillUps } from '@/db/schema';
import {
  computeConsumptionSegments,
  averageConsumption,
  consumptionInWindow,
  forecastNextFill,
  type ChainableFillUp,
} from '@/lib/consumption';
import type { FillUp } from '@/db/schema';

// ---------------------------------------------------------------------------
// Raw fill-up query (all fills for a vehicle, ascending by date for the algorithm)
// ---------------------------------------------------------------------------

function useAllFillUps(vehicleId: string) {
  return useQuery({
    queryKey: ['fillups', vehicleId, 'all-asc'],
    queryFn: async () => {
      const rows = await db
        .select()
        .from(fillUps)
        .where(eq(fillUps.vehicleId, vehicleId))
        .orderBy(fillUps.date);
      return rows as FillUp[];
    },
    enabled: !!vehicleId,
  });
}

function toChainable(fu: FillUp): ChainableFillUp {
  return {
    id: fu.id,
    date: new Date(fu.date),
    odometer: fu.odometer,
    volume: fu.volume,
    isFullTank: fu.isFullTank,
    missedPreviousFill: fu.missedPreviousFill,
  };
}

// ---------------------------------------------------------------------------
// Last fill-up
// ---------------------------------------------------------------------------

export function useLastFillUpSummary(vehicleId: string) {
  return useQuery({
    queryKey: ['fillups', vehicleId, 'last'],
    queryFn: async () => {
      const rows = await db
        .select()
        .from(fillUps)
        .where(eq(fillUps.vehicleId, vehicleId))
        .orderBy(desc(fillUps.date))
        .limit(1);
      return rows[0] ?? null;
    },
    enabled: !!vehicleId,
  });
}

// ---------------------------------------------------------------------------
// Consumption trend — current 30d vs previous 30d
// ---------------------------------------------------------------------------

export type ConsumptionTrend = {
  current: number | null; // L/100km last 30 days
  previous: number | null; // L/100km prior 30 days
  direction: 'better' | 'worse' | 'neutral' | 'no-data';
  deltaPercent: number | null;
};

export function useConsumptionTrend(vehicleId: string): {
  data: ConsumptionTrend | undefined;
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo((): ConsumptionTrend | undefined => {
    if (!allFills) return undefined;

    const segments = computeConsumptionSegments(allFills.map(toChainable));

    const now = new Date();
    const d30 = new Date(now.getTime() - 30 * 86400000);
    const d60 = new Date(now.getTime() - 60 * 86400000);

    const current = consumptionInWindow(segments, d30, now);
    const previous = consumptionInWindow(segments, d60, d30);

    if (current === null) {
      return { current: null, previous: null, direction: 'no-data', deltaPercent: null };
    }

    if (previous === null) {
      return { current, previous: null, direction: 'neutral', deltaPercent: null };
    }

    const delta = ((current - previous) / previous) * 100;
    // Higher L/100km = worse efficiency
    const direction = Math.abs(delta) < 2 ? 'neutral' : delta > 0 ? 'worse' : 'better';

    return { current, previous, direction, deltaPercent: delta };
  }, [allFills]);

  return { data, isLoading };
}

// ---------------------------------------------------------------------------
// Monthly cost summary
// ---------------------------------------------------------------------------

export type MonthlyCost = {
  thisMonth: number;
  lastMonth: number;
  delta: number; // positive = more expensive this month
};

export function useMonthlyCostSummary(vehicleId: string): {
  data: MonthlyCost | undefined;
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo((): MonthlyCost | undefined => {
    if (!allFills) return undefined;

    const now = new Date();
    const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();

    const thisMonth = allFills
      .filter((f) => f.date >= startThisMonth)
      .reduce((sum, f) => sum + f.totalCost, 0);

    const lastMonth = allFills
      .filter((f) => f.date >= startLastMonth && f.date < startThisMonth)
      .reduce((sum, f) => sum + f.totalCost, 0);

    return { thisMonth, lastMonth, delta: thisMonth - lastMonth };
  }, [allFills]);

  return { data, isLoading };
}

// ---------------------------------------------------------------------------
// Distance this month
// ---------------------------------------------------------------------------

export function useDistanceThisMonth(vehicleId: string): {
  data: number | undefined;
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo((): number | undefined => {
    if (!allFills || allFills.length < 2) return 0;

    const now = new Date();
    const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const inMonth = allFills.filter((f) => f.date >= startThisMonth);
    if (inMonth.length === 0) return 0;

    // Distance = max odometer in month - last odometer before month start
    const fillsBefore = allFills.filter((f) => f.date < startThisMonth);
    const startOdo =
      fillsBefore.length > 0 ? fillsBefore[fillsBefore.length - 1].odometer : inMonth[0].odometer;
    const endOdo = inMonth[inMonth.length - 1].odometer;

    return Math.max(0, endOdo - startOdo);
  }, [allFills]);

  return { data, isLoading };
}

// ---------------------------------------------------------------------------
// Next fill forecast
// ---------------------------------------------------------------------------

export function useNextFillForecast(
  vehicleId: string,
  tankCapacity: number,
): {
  data: { forecastOdometer: number; avgL100km: number } | null | undefined;
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo(() => {
    if (!allFills) return undefined;
    if (allFills.length === 0) return null;

    const segments = computeConsumptionSegments(allFills.map(toChainable));
    const avg = averageConsumption(segments);
    if (avg === null) return null;

    const lastFill = allFills[allFills.length - 1];
    const forecastOdometer = forecastNextFill(lastFill.odometer, avg, tankCapacity);

    return { forecastOdometer, avgL100km: avg };
  }, [allFills, tankCapacity]);

  return { data, isLoading };
}

// ---------------------------------------------------------------------------
// Chart data helpers
// ---------------------------------------------------------------------------

export type ChartPoint = { x: number; y: number }; // x = unix ms, y = value

export function useConsumptionChartData(vehicleId: string): {
  data: ChartPoint[];
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo((): ChartPoint[] => {
    if (!allFills) return [];
    const segments = computeConsumptionSegments(allFills.map(toChainable));
    return segments.map((seg) => ({
      x: seg.endDate.getTime(),
      y: Math.round(seg.litresPer100Km * 10) / 10,
    }));
  }, [allFills]);

  return { data, isLoading };
}

export function useCostPerMonthChartData(vehicleId: string): {
  data: { label: string; value: number }[];
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo(() => {
    if (!allFills) return [];
    const byMonth: Record<string, number> = {};
    for (const fu of allFills) {
      const d = new Date(fu.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      byMonth[key] = (byMonth[key] ?? 0) + fu.totalCost;
    }
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => {
        const [year, month] = key.split('-');
        const d = new Date(Number(year), Number(month) - 1, 1);
        return {
          label: d.toLocaleString('en-AU', { month: 'short', year: '2-digit' }),
          value: Math.round(value * 100) / 100,
        };
      });
  }, [allFills]);

  return { data, isLoading };
}

export function usePricePerUnitChartData(vehicleId: string): {
  data: ChartPoint[];
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo((): ChartPoint[] => {
    if (!allFills) return [];
    return allFills.map((fu) => ({
      x: fu.date,
      y: Math.round(fu.pricePerUnit * 1000) / 1000,
    }));
  }, [allFills]);

  return { data, isLoading };
}

export function useDistancePerMonthChartData(vehicleId: string): {
  data: { label: string; value: number }[];
  isLoading: boolean;
} {
  const { data: allFills, isLoading } = useAllFillUps(vehicleId);

  const data = useMemo(() => {
    if (!allFills || allFills.length < 2) return [];

    // Group fill-up odometer readings by month, compute distance as max - min per month
    const byMonth: Record<string, number[]> = {};
    for (const fu of allFills) {
      const d = new Date(fu.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!byMonth[key]) byMonth[key] = [];
      byMonth[key].push(fu.odometer);
    }

    // We need previous month's last reading to compute the month's distance
    const sortedKeys = Object.keys(byMonth).sort();
    const result: { label: string; value: number }[] = [];
    let prevLastOdo: number | null = null;

    for (const key of sortedKeys) {
      const readings = byMonth[key].sort((a, b) => a - b);
      const firstOdo = prevLastOdo ?? readings[0];
      const lastOdo = readings[readings.length - 1];
      const dist = Math.max(0, lastOdo - firstOdo);
      prevLastOdo = lastOdo;

      const [year, month] = key.split('-');
      const d = new Date(Number(year), Number(month) - 1, 1);
      result.push({
        label: d.toLocaleString('en-AU', { month: 'short', year: '2-digit' }),
        value: dist,
      });
    }
    return result;
  }, [allFills]);

  return { data, isLoading };
}
