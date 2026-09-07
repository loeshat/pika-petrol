/**
 * Dev seed — inserts realistic demo data into the local DB.
 * Contains edge cases needed to exercise consumption chain logic:
 *   - One partial fill (isFullTank: false)
 *   - One missedPreviousFill: true
 *   - Two vehicles (one archived)
 *
 * Call from the __dev__ route or a dev-menu button.
 */
import { db, withTransaction } from './client';
import { vehicles, stations, fillUps } from './schema';
import type { NewVehicle, NewStation, NewFillUp } from './schema';

const VEHICLE_ID = 'seed-vehicle-001';
const ARCHIVED_VEHICLE_ID = 'seed-vehicle-002';
const STATION_BP_ID = 'seed-station-bp';
const STATION_SHELL_ID = 'seed-station-shell';

function daysAgo(n: number): number {
  return Date.now() - n * 24 * 60 * 60 * 1000;
}

const seedVehicles: NewVehicle[] = [
  {
    id: VEHICLE_ID,
    name: 'Daily Driver',
    make: 'Toyota',
    model: 'Corolla',
    year: 2020,
    fuelType: 'petrol_95',
    tankCapacity: 50,
    odometerUnit: 'km',
    volumeUnit: 'L',
    currency: 'AUD',
    createdAt: daysAgo(200),
    archivedAt: null,
  },
  {
    id: ARCHIVED_VEHICLE_ID,
    name: 'Old Ute',
    make: 'Ford',
    model: 'Ranger',
    year: 2015,
    fuelType: 'diesel',
    tankCapacity: 80,
    odometerUnit: 'km',
    volumeUnit: 'L',
    currency: 'AUD',
    createdAt: daysAgo(400),
    archivedAt: daysAgo(60),
  },
];

const seedStations: NewStation[] = [
  {
    id: STATION_BP_ID,
    name: 'BP Bondi Junction',
    brand: 'BP',
    latitude: -33.8913,
    longitude: 151.2522,
    address: '500 Oxford St, Bondi Junction NSW 2022',
    createdAt: daysAgo(200),
  },
  {
    id: STATION_SHELL_ID,
    name: 'Shell Newtown',
    brand: 'Shell',
    latitude: -33.8978,
    longitude: 151.178,
    address: '292 King St, Newtown NSW 2042',
    createdAt: daysAgo(180),
  },
];

// 30 realistic fill-ups for the daily driver
// Odometer starts at 45000, ~10-12 L/100km (realistic Corolla)
// ~500km per fill, every 10-15 days
const seedFillUps: NewFillUp[] = [
  // Earliest fill — anchor only (no previous full tank available)
  {
    id: 'seed-fill-001',
    vehicleId: VEHICLE_ID,
    date: daysAgo(180),
    odometer: 45000,
    volume: 38.2,
    pricePerUnit: 1.789,
    totalCost: 68.34,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(180),
  },
  {
    id: 'seed-fill-002',
    vehicleId: VEHICLE_ID,
    date: daysAgo(167),
    odometer: 45512,
    volume: 40.1,
    pricePerUnit: 1.82,
    totalCost: 72.98,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(167),
  },
  {
    id: 'seed-fill-003',
    vehicleId: VEHICLE_ID,
    date: daysAgo(154),
    odometer: 46025,
    volume: 39.4,
    pricePerUnit: 1.795,
    totalCost: 70.72,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(154),
  },
  // Partial fill — tank not full, included in volume but chain doesn't close here
  {
    id: 'seed-fill-004',
    vehicleId: VEHICLE_ID,
    date: daysAgo(148),
    odometer: 46310,
    volume: 20.0,
    pricePerUnit: 1.75,
    totalCost: 35.0,
    isFullTank: false,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: 'Only had cash for a partial',
    location: null,
    createdAt: daysAgo(148),
  },
  // This fill closes the segment that includes the partial above
  {
    id: 'seed-fill-005',
    vehicleId: VEHICLE_ID,
    date: daysAgo(141),
    odometer: 46558,
    volume: 22.8,
    pricePerUnit: 1.81,
    totalCost: 41.27,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(141),
  },
  {
    id: 'seed-fill-006',
    vehicleId: VEHICLE_ID,
    date: daysAgo(128),
    odometer: 47070,
    volume: 39.9,
    pricePerUnit: 1.849,
    totalCost: 73.77,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(128),
  },
  {
    id: 'seed-fill-007',
    vehicleId: VEHICLE_ID,
    date: daysAgo(115),
    odometer: 47595,
    volume: 40.5,
    pricePerUnit: 1.879,
    totalCost: 76.1,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(115),
  },
  // Missed previous fill — chain breaks, this becomes new anchor
  {
    id: 'seed-fill-008',
    vehicleId: VEHICLE_ID,
    date: daysAgo(100),
    odometer: 48350,
    volume: 41.2,
    pricePerUnit: 1.91,
    totalCost: 78.69,
    isFullTank: true,
    missedPreviousFill: true,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: 'Forgot to log the fill in between',
    location: null,
    createdAt: daysAgo(100),
  },
  {
    id: 'seed-fill-009',
    vehicleId: VEHICLE_ID,
    date: daysAgo(87),
    odometer: 48882,
    volume: 38.8,
    pricePerUnit: 1.899,
    totalCost: 73.68,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(87),
  },
  {
    id: 'seed-fill-010',
    vehicleId: VEHICLE_ID,
    date: daysAgo(74),
    odometer: 49401,
    volume: 40.3,
    pricePerUnit: 1.869,
    totalCost: 75.32,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(74),
  },
  {
    id: 'seed-fill-011',
    vehicleId: VEHICLE_ID,
    date: daysAgo(61),
    odometer: 49940,
    volume: 39.6,
    pricePerUnit: 1.859,
    totalCost: 73.62,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(61),
  },
  {
    id: 'seed-fill-012',
    vehicleId: VEHICLE_ID,
    date: daysAgo(48),
    odometer: 50475,
    volume: 41.0,
    pricePerUnit: 1.919,
    totalCost: 78.68,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: '50k milestone!',
    location: null,
    createdAt: daysAgo(48),
  },
  {
    id: 'seed-fill-013',
    vehicleId: VEHICLE_ID,
    date: daysAgo(35),
    odometer: 51012,
    volume: 38.9,
    pricePerUnit: 1.889,
    totalCost: 73.48,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(35),
  },
  {
    id: 'seed-fill-014',
    vehicleId: VEHICLE_ID,
    date: daysAgo(22),
    odometer: 51550,
    volume: 40.7,
    pricePerUnit: 1.939,
    totalCost: 78.92,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_BP_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(22),
  },
  {
    id: 'seed-fill-015',
    vehicleId: VEHICLE_ID,
    date: daysAgo(9),
    odometer: 52088,
    volume: 39.2,
    pricePerUnit: 1.899,
    totalCost: 74.44,
    isFullTank: true,
    missedPreviousFill: false,
    stationId: STATION_SHELL_ID,
    fuelGrade: '95',
    notes: null,
    location: null,
    createdAt: daysAgo(9),
  },
];

export async function seedDatabase(): Promise<void> {
  await withTransaction(async (tx) => {
    // Clear existing seed data (idempotent)
    await tx.delete(fillUps);
    await tx.delete(stations);
    await tx.delete(vehicles);

    // Insert in FK dependency order
    await tx.insert(vehicles).values(seedVehicles);
    await tx.insert(stations).values(seedStations);
    await tx.insert(fillUps).values(seedFillUps);
  });
}
