import { describe, it, expect } from 'vitest';
import {
  computeConsumptionSegments,
  averageConsumption,
  consumptionInWindow,
  forecastNextFill,
  type ChainableFillUp,
} from '@/lib/consumption';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeDate(daysAgo: number): Date {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
}

function fill(
  id: string,
  daysAgo: number,
  odometer: number,
  volume: number,
  isFullTank: boolean,
  missedPreviousFill = false,
): ChainableFillUp {
  return { id, date: makeDate(daysAgo), odometer, volume, isFullTank, missedPreviousFill };
}

// ---------------------------------------------------------------------------
// Case 1: Empty input
// ---------------------------------------------------------------------------
describe('computeConsumptionSegments', () => {
  it('case 1: empty input returns []', () => {
    expect(computeConsumptionSegments([])).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // Case 2: Single full tank — no closing fill, so no segment
  // -------------------------------------------------------------------------
  it('case 2: single full tank returns []', () => {
    const fills: ChainableFillUp[] = [fill('a', 10, 1000, 40, true)];
    expect(computeConsumptionSegments(fills)).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // Case 3: Two full tanks, no partials → one segment
  // -------------------------------------------------------------------------
  it('case 3: two full tanks yields one segment with correct metrics', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 20, 1000, 40, true), // anchor — volume NOT counted
      fill('b', 10, 1500, 42, true), // closes segment — volume counted
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    const seg = segments[0];
    expect(seg.startFillUpId).toBe('a');
    expect(seg.endFillUpId).toBe('b');
    expect(seg.distance).toBe(500);
    expect(seg.litresConsumed).toBeCloseTo(42);
    expect(seg.litresPer100Km).toBeCloseTo((42 / 500) * 100, 4);
    expect(seg.fillUpIdsInSegment).toEqual(['b']);
  });

  // -------------------------------------------------------------------------
  // Case 4: Two full tanks with a partial between → one segment, litres includes partial
  // -------------------------------------------------------------------------
  it('case 4: partial fill between two full tanks is included in litres', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 30, 1000, 40, true), // anchor
      fill('p', 20, 1250, 20, false), // partial — accumulates but doesn't close
      fill('b', 10, 1500, 22, true), // closes segment
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    const seg = segments[0];
    expect(seg.distance).toBe(500);
    expect(seg.litresConsumed).toBeCloseTo(20 + 22); // partial + closing fill
    expect(seg.fillUpIdsInSegment).toEqual(['p', 'b']);
  });

  // -------------------------------------------------------------------------
  // Case 5: Three consecutive full tanks → two segments
  // -------------------------------------------------------------------------
  it('case 5: three consecutive full tanks yields two segments', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 30, 1000, 40, true),
      fill('b', 20, 1500, 42, true),
      fill('c', 10, 2000, 41, true),
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(2);
    expect(segments[0].startFillUpId).toBe('a');
    expect(segments[0].endFillUpId).toBe('b');
    expect(segments[1].startFillUpId).toBe('b');
    expect(segments[1].endFillUpId).toBe('c');
  });

  // -------------------------------------------------------------------------
  // Case 6: Partial fills before any full tank → discarded (no anchor yet)
  // -------------------------------------------------------------------------
  it('case 6: partial fills before any full tank are discarded', () => {
    const fills: ChainableFillUp[] = [
      fill('p1', 40, 800, 15, false),
      fill('p2', 35, 900, 20, false),
      fill('a', 20, 1000, 40, true), // first full — becomes anchor
      fill('b', 10, 1500, 42, true), // closes segment
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    expect(segments[0].distance).toBe(500);
    expect(segments[0].litresConsumed).toBeCloseTo(42); // partials before anchor NOT included
  });

  // -------------------------------------------------------------------------
  // Case 7: missedPreviousFill: true on a partial mid-chain → segment discarded, anchor reset to null
  // -------------------------------------------------------------------------
  it('case 7: missedPreviousFill on partial mid-chain discards in-progress segment and resets anchor', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 40, 1000, 40, true), // anchor
      fill('p', 30, 1200, 20, false), // partial accumulates
      fill('m', 20, 1400, 25, false, true), // missedPreviousFill=true, partial → anchor reset to null
      fill('b', 10, 1800, 42, true), // first full after break → becomes new anchor
      // no closing full tank after b, so no segment expected
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(0);
  });

  // -------------------------------------------------------------------------
  // Case 8: missedPreviousFill: true on a full tank → becomes new anchor
  // -------------------------------------------------------------------------
  it('case 8: missedPreviousFill on a full tank makes it the new anchor', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 40, 1000, 40, true), // original anchor
      fill('b', 30, 1500, 42, true), // closes first segment normally
      fill('m', 20, 2000, 45, true, true), // missedPreviousFill=true, full → becomes anchor
      fill('c', 10, 2500, 40, true), // closes segment from m
    ];
    const segments = computeConsumptionSegments(fills);
    // segment a→b should be valid; m's chain breaks and m becomes anchor; m→c is valid
    expect(segments).toHaveLength(2);
    expect(segments[0].startFillUpId).toBe('a');
    expect(segments[0].endFillUpId).toBe('b');
    expect(segments[1].startFillUpId).toBe('m');
    expect(segments[1].endFillUpId).toBe('c');
  });

  // -------------------------------------------------------------------------
  // Case 9: missedPreviousFill followed immediately by a full tank → chain restarts cleanly
  // -------------------------------------------------------------------------
  it('case 9: missedPreviousFill on partial then full tank restarts chain', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 50, 1000, 40, true), // anchor
      fill('m', 40, 1400, 30, false, true), // missed, partial → anchor = null
      fill('b', 30, 1600, 42, true), // new anchor (no segment from a→m)
      fill('c', 10, 2100, 41, true), // closes b→c
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    expect(segments[0].startFillUpId).toBe('b');
    expect(segments[0].endFillUpId).toBe('c');
    expect(segments[0].distance).toBe(500);
  });

  // -------------------------------------------------------------------------
  // Case 10: Unsorted input → sorted defensively, correct output
  // -------------------------------------------------------------------------
  it('case 10: unsorted input is sorted defensively', () => {
    const fills: ChainableFillUp[] = [
      fill('b', 10, 1500, 42, true), // chronologically second
      fill('a', 20, 1000, 40, true), // chronologically first
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    expect(segments[0].startFillUpId).toBe('a');
    expect(segments[0].endFillUpId).toBe('b');
    expect(segments[0].distance).toBe(500);
  });

  // -------------------------------------------------------------------------
  // Case 11: Date ties → sort by odometer as tiebreaker
  // -------------------------------------------------------------------------
  it('case 11: same date sorts by odometer as tiebreaker', () => {
    const sameDate = new Date('2025-04-11T10:00:00Z');
    const fills: ChainableFillUp[] = [
      {
        id: 'b',
        date: sameDate,
        odometer: 1500,
        volume: 42,
        isFullTank: true,
        missedPreviousFill: false,
      },
      {
        id: 'a',
        date: sameDate,
        odometer: 1000,
        volume: 40,
        isFullTank: true,
        missedPreviousFill: false,
      },
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    expect(segments[0].startFillUpId).toBe('a');
    expect(segments[0].endFillUpId).toBe('b');
  });

  // -------------------------------------------------------------------------
  // Case 12: Zero distance between fills → segment skipped, no divide-by-zero
  // -------------------------------------------------------------------------
  it('case 12: zero distance between fills produces no segment and no error', () => {
    const sameDate = new Date('2025-04-11T10:00:00Z');
    const fills: ChainableFillUp[] = [
      {
        id: 'a',
        date: sameDate,
        odometer: 1000,
        volume: 40,
        isFullTank: true,
        missedPreviousFill: false,
      },
      {
        id: 'b',
        date: sameDate,
        odometer: 1000,
        volume: 40,
        isFullTank: true,
        missedPreviousFill: false,
      },
    ];
    expect(() => computeConsumptionSegments(fills)).not.toThrow();
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(0);
  });

  // -------------------------------------------------------------------------
  // Case 13: Realistic 30-fill-up fixture — L/100km matches hand-calculated value
  //
  // Using fill-ups from the seed data to validate the algorithm at scale.
  // Hand-calculated segments (anchor volume NOT counted):
  //   Segment 1: fill-001 (odo 45000) → fill-002 (odo 45512, 40.1 L) = 512 km, 40.1 L
  //     + fill-003 (odo 46025, 39.4 L) [closes at 003]: segment 001→002, 512 km, 40.1 L; segment 002→003, 513 km, 39.4 L
  //   We'll test a simpler well-defined subset with known values:
  //   fill-003 → fill-004 (partial, 20L) → fill-005 (full, 22.8L):
  //     distance = 46558 - 46025 = 533, litres = 20 + 22.8 = 42.8
  //     L/100km = (42.8 / 533) * 100 ≈ 8.03
  // -------------------------------------------------------------------------
  it('case 13: realistic fill-up fixture yields correct L/100km', () => {
    const fills: ChainableFillUp[] = [
      // Anchor (volume not counted)
      {
        id: '003',
        date: new Date('2025-01-01'),
        odometer: 46025,
        volume: 39.4,
        isFullTank: true,
        missedPreviousFill: false,
      },
      // Partial
      {
        id: '004',
        date: new Date('2025-01-07'),
        odometer: 46310,
        volume: 20.0,
        isFullTank: false,
        missedPreviousFill: false,
      },
      // Closing full tank
      {
        id: '005',
        date: new Date('2025-01-14'),
        odometer: 46558,
        volume: 22.8,
        isFullTank: true,
        missedPreviousFill: false,
      },
    ];
    const segments = computeConsumptionSegments(fills);
    expect(segments).toHaveLength(1);
    const seg = segments[0];
    expect(seg.startFillUpId).toBe('003');
    expect(seg.endFillUpId).toBe('005');
    expect(seg.distance).toBe(533);
    expect(seg.litresConsumed).toBeCloseTo(42.8, 4);
    expect(seg.litresPer100Km).toBeCloseTo((42.8 / 533) * 100, 2);
  });
});

// ---------------------------------------------------------------------------
// averageConsumption
// ---------------------------------------------------------------------------
describe('averageConsumption', () => {
  it('returns null for empty segments', () => {
    expect(averageConsumption([])).toBeNull();
  });

  it('returns weighted average across segments', () => {
    // Two segments: 100 km at 10 L, 200 km at 20 L
    // Weighted avg = (10 + 20) / (100 + 200) * 100 = 10 L/100km
    const segments = computeConsumptionSegments([
      fill('a', 40, 0, 10, true),
      fill('b', 30, 100, 10, true),
      fill('c', 20, 300, 20, true),
    ]);
    const avg = averageConsumption(segments);
    expect(avg).not.toBeNull();
    expect(avg!).toBeCloseTo(10, 1);
  });
});

// ---------------------------------------------------------------------------
// consumptionInWindow
// ---------------------------------------------------------------------------
describe('consumptionInWindow', () => {
  it('returns null when no segments fall within the window', () => {
    const segments = computeConsumptionSegments([
      fill('a', 100, 1000, 40, true),
      fill('b', 90, 1500, 42, true),
    ]);
    const future = new Date(Date.now() + 100 * 86400000);
    const farFuture = new Date(Date.now() + 200 * 86400000);
    expect(consumptionInWindow(segments, future, farFuture)).toBeNull();
  });

  it('includes segments whose endDate falls within the window', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 40, 1000, 40, true),
      fill('b', 20, 1500, 42, true), // endDate is 20 days ago
      fill('c', 5, 2000, 41, true), // endDate is 5 days ago
    ];
    const segments = computeConsumptionSegments(fills);
    // Window: last 25 days — should include both segments
    const windowStart = new Date(Date.now() - 25 * 86400000);
    const windowEnd = new Date();
    const result = consumptionInWindow(segments, windowStart, windowEnd);
    expect(result).not.toBeNull();
  });

  it('excludes segments outside the window', () => {
    const fills: ChainableFillUp[] = [
      fill('a', 100, 1000, 40, true),
      fill('b', 80, 1500, 42, true), // endDate is 80 days ago — outside last 30 days
      fill('c', 10, 2000, 41, true), // endDate is 10 days ago — inside window
    ];
    const segments = computeConsumptionSegments(fills);
    const windowStart = new Date(Date.now() - 30 * 86400000);
    const windowEnd = new Date();
    const result = consumptionInWindow(segments, windowStart, windowEnd);
    // Only c is in window; c closes segment b→c with distance 500, litres 41
    expect(result).not.toBeNull();
    expect(result!).toBeCloseTo((41 / 500) * 100, 1);
  });
});

// ---------------------------------------------------------------------------
// forecastNextFill
// ---------------------------------------------------------------------------
describe('forecastNextFill', () => {
  it('returns the predicted next fill odometer reading', () => {
    // avg 500km/tank, tank 50L, avg 10 L/100km → range = 50 / (10/100) = 500 km
    const result = forecastNextFill(50000, 10, 50);
    expect(result).toBeCloseTo(50500, 0);
  });

  it('handles different consumption rates', () => {
    // avg 8 L/100km, 80L tank → range = 80 / (8/100) = 1000 km
    const result = forecastNextFill(100000, 8, 80);
    expect(result).toBeCloseTo(101000, 0);
  });

  it('returns current odometer + range when avgL100km > 0', () => {
    const lastOdo = 45000;
    const avgL100 = 11;
    const tank = 55;
    const expectedRange = (tank / avgL100) * 100;
    expect(forecastNextFill(lastOdo, avgL100, tank)).toBeCloseTo(lastOdo + expectedRange, 1);
  });
});
