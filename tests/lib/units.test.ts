import { describe, it, expect } from 'vitest';
import {
  convertDistance,
  convertVolume,
  formatDistance,
  formatVolume,
  formatPrice,
  KM_PER_MI,
  L_PER_US_GAL,
  L_PER_UK_GAL,
} from '@/lib/units';

describe('constants', () => {
  it('KM_PER_MI is 1.60934', () => {
    expect(KM_PER_MI).toBeCloseTo(1.60934, 5);
  });

  it('L_PER_US_GAL is 3.78541', () => {
    expect(L_PER_US_GAL).toBeCloseTo(3.78541, 5);
  });

  it('L_PER_UK_GAL is 4.54609', () => {
    expect(L_PER_UK_GAL).toBeCloseTo(4.54609, 5);
  });
});

describe('convertDistance', () => {
  it('km → km is a no-op', () => {
    expect(convertDistance(100, 'km', 'km')).toBeCloseTo(100, 5);
  });

  it('mi → mi is a no-op', () => {
    expect(convertDistance(50, 'mi', 'mi')).toBeCloseTo(50, 5);
  });

  it('100 km → mi', () => {
    expect(convertDistance(100, 'km', 'mi')).toBeCloseTo(62.1371, 3);
  });

  it('1 mi → km', () => {
    expect(convertDistance(1, 'mi', 'km')).toBeCloseTo(1.60934, 4);
  });

  it('round-trips km → mi → km within tolerance', () => {
    const original = 250;
    const inMi = convertDistance(original, 'km', 'mi');
    const backToKm = convertDistance(inMi, 'mi', 'km');
    expect(backToKm).toBeCloseTo(original, 4);
  });

  it('throws on negative value', () => {
    expect(() => convertDistance(-1, 'km', 'mi')).toThrow();
  });

  it('throws on invalid unit', () => {
    // @ts-expect-error testing runtime guard
    expect(() => convertDistance(100, 'km', 'furlongs')).toThrow();
  });
});

describe('convertVolume', () => {
  it('L → L is a no-op', () => {
    expect(convertVolume(40, 'L', 'L')).toBeCloseTo(40, 5);
  });

  it('1 US gal → L', () => {
    expect(convertVolume(1, 'gal_us', 'L')).toBeCloseTo(3.78541, 4);
  });

  it('1 UK gal → L', () => {
    expect(convertVolume(1, 'gal_uk', 'L')).toBeCloseTo(4.54609, 4);
  });

  it('10 L → US gal', () => {
    expect(convertVolume(10, 'L', 'gal_us')).toBeCloseTo(2.64172, 4);
  });

  it('round-trips L → gal_us → L', () => {
    const original = 42.5;
    const inGal = convertVolume(original, 'L', 'gal_us');
    const backToL = convertVolume(inGal, 'gal_us', 'L');
    expect(backToL).toBeCloseTo(original, 4);
  });

  it('round-trips L → gal_uk → L', () => {
    const original = 55.0;
    const inGal = convertVolume(original, 'L', 'gal_uk');
    const backToL = convertVolume(inGal, 'gal_uk', 'L');
    expect(backToL).toBeCloseTo(original, 4);
  });

  it('throws on negative value', () => {
    expect(() => convertVolume(-5, 'L', 'gal_us')).toThrow();
  });

  it('throws on invalid unit', () => {
    // @ts-expect-error testing runtime guard
    expect(() => convertVolume(10, 'L', 'barrels')).toThrow();
  });
});

describe('formatDistance', () => {
  it('formats km with 0 decimal places', () => {
    expect(formatDistance(512, 'km')).toBe('512 km');
  });

  it('formats miles with 0 decimal places', () => {
    expect(formatDistance(318, 'mi')).toBe('318 mi');
  });

  it('rounds down correctly', () => {
    expect(formatDistance(512.4, 'km')).toBe('512 km');
  });

  it('rounds up correctly', () => {
    expect(formatDistance(512.6, 'km')).toBe('513 km');
  });
});

describe('formatVolume', () => {
  it('formats litres to 2 decimal places', () => {
    expect(formatVolume(40.1, 'L')).toBe('40.10 L');
  });

  it('formats US gallons to 2 decimal places', () => {
    expect(formatVolume(10.5, 'gal_us')).toBe('10.50 gal');
  });

  it('formats UK gallons to 2 decimal places', () => {
    expect(formatVolume(8.75, 'gal_uk')).toBe('8.75 gal');
  });
});

describe('formatPrice', () => {
  it('formats price per litre to 3 decimal places', () => {
    expect(formatPrice(1.789, 'L')).toBe('$1.789/L');
  });

  it('formats price per US gallon to 3 decimal places', () => {
    expect(formatPrice(3.499, 'gal_us')).toBe('$3.499/gal');
  });

  it('formats price per UK gallon to 3 decimal places', () => {
    expect(formatPrice(4.125, 'gal_uk')).toBe('$4.125/gal');
  });
});
