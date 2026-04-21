/**
 * Unit conversion utilities — pure functions, no side effects.
 * Supported distance units: 'km' | 'mi'
 * Supported volume units:   'L' | 'gal_us' | 'gal_uk'
 */

export type DistanceUnit = 'km' | 'mi';
export type VolumeUnit = 'L' | 'gal_us' | 'gal_uk';

export const KM_PER_MI = 1.60934;
export const L_PER_US_GAL = 3.78541;
export const L_PER_UK_GAL = 4.54609;

// ---------------------------------------------------------------------------
// Distance
// ---------------------------------------------------------------------------

export function convertDistance(value: number, from: DistanceUnit, to: DistanceUnit): number {
  if (value < 0) throw new RangeError(`convertDistance: value must be >= 0, got ${value}`);
  if (from !== 'km' && from !== 'mi')
    throw new TypeError(`convertDistance: unknown unit "${from}"`);
  if (to !== 'km' && to !== 'mi') throw new TypeError(`convertDistance: unknown unit "${to}"`);
  if (from === to) return value;
  return from === 'km' ? value / KM_PER_MI : value * KM_PER_MI;
}

export function formatDistance(value: number, unit: DistanceUnit): string {
  return `${Math.round(value)} ${unit}`;
}

// ---------------------------------------------------------------------------
// Volume
// ---------------------------------------------------------------------------

export function convertVolume(value: number, from: VolumeUnit, to: VolumeUnit): number {
  if (value < 0) throw new RangeError(`convertVolume: value must be >= 0, got ${value}`);
  const validUnits: VolumeUnit[] = ['L', 'gal_us', 'gal_uk'];
  if (!validUnits.includes(from)) throw new TypeError(`convertVolume: unknown unit "${from}"`);
  if (!validUnits.includes(to)) throw new TypeError(`convertVolume: unknown unit "${to}"`);
  if (from === to) return value;

  // Normalise to litres first
  let litres: number;
  switch (from) {
    case 'L':
      litres = value;
      break;
    case 'gal_us':
      litres = value * L_PER_US_GAL;
      break;
    case 'gal_uk':
      litres = value * L_PER_UK_GAL;
      break;
  }

  switch (to) {
    case 'L':
      return litres;
    case 'gal_us':
      return litres / L_PER_US_GAL;
    case 'gal_uk':
      return litres / L_PER_UK_GAL;
  }
}

export function formatVolume(value: number, unit: VolumeUnit): string {
  const label = unit === 'L' ? 'L' : 'gal';
  return `${value.toFixed(2)} ${label}`;
}

// ---------------------------------------------------------------------------
// Price per unit
// ---------------------------------------------------------------------------

export function formatPrice(pricePerUnit: number, unit: VolumeUnit): string {
  const label = unit === 'L' ? 'L' : 'gal';
  return `$${pricePerUnit.toFixed(3)}/${label}`;
}
