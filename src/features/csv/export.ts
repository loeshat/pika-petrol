/**
 * CSV export — produces a ZIP file containing fill_ups.csv, vehicles.csv, stations.csv.
 * The ZIP is written to the OS cache directory and shared via the native share sheet.
 *
 * Uses: papaparse (CSV serialisation), fflate (ZIP), expo-file-system, expo-sharing.
 */
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import Papa from 'papaparse';
import { strToU8, zipSync } from 'fflate';
import { db } from '@/db/client';
import { vehicles, stations, fillUps } from '@/db/schema';
import type { Vehicle, Station, FillUp } from '@/db/schema';

// ---------------------------------------------------------------------------
// Row serialisers — match the canonical CSV schema from CLAUDE.md §8.1
// ---------------------------------------------------------------------------

function vehicleToRow(v: Vehicle) {
  return {
    id: v.id,
    name: v.name,
    make: v.make,
    model: v.model,
    year: v.year,
    fuel_type: v.fuelType,
    tank_capacity: v.tankCapacity,
    odometer_unit: v.odometerUnit,
    volume_unit: v.volumeUnit,
    currency: v.currency,
    created_at: new Date(v.createdAt).toISOString(),
    archived_at: v.archivedAt ? new Date(v.archivedAt).toISOString() : '',
  };
}

function stationToRow(s: Station) {
  return {
    id: s.id,
    name: s.name,
    brand: s.brand ?? '',
    latitude: s.latitude ?? '',
    longitude: s.longitude ?? '',
    address: s.address ?? '',
  };
}

function fillUpToRow(f: FillUp) {
  return {
    id: f.id,
    vehicle_id: f.vehicleId,
    date: new Date(f.date).toISOString(),
    odometer: f.odometer,
    volume: f.volume,
    volume_unit: 'L',
    price_per_unit: f.pricePerUnit,
    total_cost: f.totalCost,
    currency: 'AUD',
    is_full_tank: f.isFullTank ? 'true' : 'false',
    missed_previous_fill: f.missedPreviousFill ? 'true' : 'false',
    fuel_grade: f.fuelGrade ?? '',
    station_name: '',
    station_brand: '',
    latitude: '',
    longitude: '',
    notes: f.notes ?? '',
  };
}

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export type ExportResult = { uri: string };

export async function exportData(): Promise<ExportResult> {
  // 1. Query all data
  const [vehicleRows, stationRows, fillUpRows] = await Promise.all([
    db.select().from(vehicles),
    db.select().from(stations),
    db.select().from(fillUps),
  ]);

  // 2. Serialise to CSV strings
  const vehiclesCsv = Papa.unparse(vehicleRows.map(vehicleToRow), { newline: '\n' });
  const stationsCsv = Papa.unparse(stationRows.map(stationToRow), { newline: '\n' });
  const fillUpsCsv = Papa.unparse(fillUpRows.map(fillUpToRow), { newline: '\n' });

  const manifest = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      appVersion: '1.0.0',
      schemaVersion: 1,
      counts: {
        vehicles: vehicleRows.length,
        stations: stationRows.length,
        fillUps: fillUpRows.length,
      },
    },
    null,
    2,
  );

  // 3. Zip in memory
  const zipped = zipSync({
    'vehicles.csv': strToU8(vehiclesCsv),
    'stations.csv': strToU8(stationsCsv),
    'fill_ups.csv': strToU8(fillUpsCsv),
    'manifest.json': strToU8(manifest),
  });

  // 4. Write to cache directory
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `pika-petrol-export-${dateStr}.zip`;
  const uri = `${FileSystem.cacheDirectory}${filename}`;

  // Convert Uint8Array to base64 for expo-file-system
  const base64 = uint8ArrayToBase64(zipped);
  await FileSystem.writeAsStringAsync(uri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return { uri };
}

export async function shareExport(uri: string): Promise<void> {
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Sharing is not available on this device');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/zip',
    dialogTitle: 'Save or share your Pika Petrol data',
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
