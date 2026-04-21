/**
 * Fuel consumption computation — pure functions, no side effects.
 *
 * All consumption figures use the "full-to-full chain" algorithm.
 * See CLAUDE.md §9 for the definitive specification and required test cases.
 */

export type ChainableFillUp = {
  id: string;
  date: Date;
  odometer: number;
  volume: number;
  isFullTank: boolean;
  missedPreviousFill: boolean;
};

export type ConsumptionSegment = {
  /** The anchoring full tank — its volume is NOT counted, only provides start odometer. */
  startFillUpId: string;
  /** The closing full tank — its volume IS counted. */
  endFillUpId: string;
  startOdometer: number;
  endOdometer: number;
  distance: number;
  /** Sum of volumes after anchor, up to and including the closing fill. */
  litresConsumed: number;
  litresPer100Km: number;
  endDate: Date;
  /** All fill-up IDs between (and including) the closing fill; excludes the anchor. */
  fillUpIdsInSegment: string[];
};

/**
 * Produce consumption segments from a list of fill-ups.
 *
 * Rules:
 *   1. A segment is anchored by a full tank (isFullTank === true).
 *   2. The segment closes at the next full tank.
 *   3. Partial fills between two full tanks are INCLUDED in litres but do NOT
 *      close the segment.
 *   4. If any fill-up has missedPreviousFill === true, the chain BREAKS at that
 *      fill-up. In-progress accumulation is discarded. A new anchor search
 *      starts from that fill-up (it becomes the new anchor only if full).
 *   5. The anchoring fill-up's volume is NOT counted.
 *   6. A segment requires distance > 0 and litresConsumed > 0 to be emitted.
 *
 * Complexity: O(n) single pass after O(n log n) sort.
 */
export function computeConsumptionSegments(fillUps: ChainableFillUp[]): ConsumptionSegment[] {
  const sorted = [...fillUps].sort(
    (a, b) => a.date.getTime() - b.date.getTime() || a.odometer - b.odometer,
  );

  const segments: ConsumptionSegment[] = [];
  let anchor: ChainableFillUp | null = null;
  let litresSinceAnchor = 0;
  let idsSinceAnchor: string[] = [];

  for (const fill of sorted) {
    if (fill.missedPreviousFill) {
      // Chain breaks — discard in-progress accumulation
      anchor = fill.isFullTank ? fill : null;
      litresSinceAnchor = 0;
      idsSinceAnchor = [];
      continue;
    }

    if (anchor === null) {
      // No anchor yet — only a full tank can start a chain
      if (fill.isFullTank) {
        anchor = fill;
        litresSinceAnchor = 0;
        idsSinceAnchor = [];
      }
      continue;
    }

    // We have an anchor — accumulate this fill
    litresSinceAnchor += fill.volume;
    idsSinceAnchor.push(fill.id);

    if (fill.isFullTank) {
      // This full tank closes the current segment
      const distance = fill.odometer - anchor.odometer;
      if (distance > 0 && litresSinceAnchor > 0) {
        segments.push({
          startFillUpId: anchor.id,
          endFillUpId: fill.id,
          startOdometer: anchor.odometer,
          endOdometer: fill.odometer,
          distance,
          litresConsumed: litresSinceAnchor,
          litresPer100Km: (litresSinceAnchor / distance) * 100,
          endDate: fill.date,
          fillUpIdsInSegment: [...idsSinceAnchor],
        });
      }
      // This fill now becomes the next anchor
      anchor = fill;
      litresSinceAnchor = 0;
      idsSinceAnchor = [];
    }
  }

  return segments;
}

/**
 * Distance-weighted average consumption across all segments.
 * Returns null if there are no segments.
 */
export function averageConsumption(segments: ConsumptionSegment[]): number | null {
  if (segments.length === 0) return null;
  const totalDistance = segments.reduce((sum, seg) => sum + seg.distance, 0);
  const totalLitres = segments.reduce((sum, seg) => sum + seg.litresConsumed, 0);
  if (totalDistance === 0) return null;
  return (totalLitres / totalDistance) * 100;
}

/**
 * Average consumption for segments whose endDate falls within [windowStart, windowEnd].
 * Returns null if no qualifying segments.
 */
export function consumptionInWindow(
  segments: ConsumptionSegment[],
  windowStart: Date,
  windowEnd: Date,
): number | null {
  const inWindow = segments.filter((s) => s.endDate >= windowStart && s.endDate <= windowEnd);
  return averageConsumption(inWindow);
}

/**
 * Forecast the odometer reading at which the next fill-up will be needed.
 * Based on: range = tankCapacity / (avgL100km / 100)
 */
export function forecastNextFill(
  lastOdometer: number,
  avgL100km: number,
  tankCapacity: number,
): number {
  if (avgL100km <= 0) return lastOdometer;
  const rangeKm = (tankCapacity / avgL100km) * 100;
  return lastOdometer + rangeKm;
}
