/**
 * CSV import — two modes:
 *   1. Pika ZIP — canonical export format, imports by ID deduplication.
 *   2. Foreign CSV — column mapping wizard.
 *
 * All imports run in a single DB transaction: all-or-nothing for unhandled errors,
 * but individual row validation failures accumulate and are reported without aborting.
 */
import Papa from 'papaparse';
import { unzipSync, strFromU8 } from 'fflate';
import { and, eq } from 'drizzle-orm';
import { db, withTransaction } from '@/db/client';
import { vehicles, stations, fillUps } from '@/db/schema';
import { generateId } from '@/lib/uuid';
import { CreateFillUpSchema } from '@/features/fillups/schema';
import { CreateVehicleSchema } from '@/features/vehicles/schema';

// ---------------------------------------------------------------------------
// Shared types
// ---------------------------------------------------------------------------

export type ImportSummary = {
  imported: number;
  skipped: number; // duplicates
  errors: { row: number; reason: string }[];
};

// ---------------------------------------------------------------------------
// Mode 1: Pika ZIP import
// ---------------------------------------------------------------------------

export async function importPikaZip(zipBytes: Uint8Array): Promise<ImportSummary> {
  const files = unzipSync(zipBytes);

  const readCsv = (filename: string): Record<string, string>[] => {
    const data = files[filename];
    if (!data) return [];
    const text = strFromU8(data);
    const result = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
    return result.data;
  };

  const vehicleRows = readCsv('vehicles.csv');
  const stationRows = readCsv('stations.csv');
  const fillUpRows = readCsv('fill_ups.csv');

  let imported = 0;
  let skipped = 0;
  const errors: ImportSummary['errors'] = [];

  await withTransaction(async (tx) => {
    // Vehicles — insert, silently skip duplicates (PK conflict)
    for (const row of vehicleRows) {
      if (!row.id) continue;
      try {
        // Insert one row at a time so TS overload resolution is unambiguous
        const vehicleRow = {
          id: row.id,
          name: row.name,
          make: row.make,
          model: row.model,
          year: parseInt(row.year, 10),
          fuelType: row.fuel_type,
          tankCapacity: parseFloat(row.tank_capacity),
          odometerUnit: row.odometer_unit,
          volumeUnit: row.volume_unit,
          currency: row.currency,
          createdAt: new Date(row.created_at).getTime(),
          archivedAt: row.archived_at ? new Date(row.archived_at).getTime() : null,
        } as const;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (tx.insert(vehicles) as any).values(vehicleRow).onConflictDoNothing();
        imported++;
      } catch {
        skipped++;
      }
    }

    // Stations
    for (const row of stationRows) {
      if (!row.id) continue;
      try {
        await tx
          .insert(stations)
          .values({
            id: row.id,
            name: row.name,
            brand: row.brand || null,
            latitude: row.latitude ? parseFloat(row.latitude) : null,
            longitude: row.longitude ? parseFloat(row.longitude) : null,
            address: row.address || null,
            createdAt: Date.now(),
          })
          .onConflictDoNothing();
        imported++;
      } catch {
        skipped++;
      }
    }

    // Fill-ups
    for (const row of fillUpRows) {
      if (!row.id) continue;
      try {
        await tx
          .insert(fillUps)
          .values({
            id: row.id,
            vehicleId: row.vehicle_id,
            date: new Date(row.date).getTime(),
            odometer: parseFloat(row.odometer),
            volume: parseFloat(row.volume),
            pricePerUnit: parseFloat(row.price_per_unit),
            totalCost: parseFloat(row.total_cost),
            isFullTank: row.is_full_tank === 'true',
            missedPreviousFill: row.missed_previous_fill === 'true',
            stationId: null,
            fuelGrade: row.fuel_grade || null,
            notes: row.notes || null,
            location: null,
            createdAt: Date.now(),
          })
          .onConflictDoNothing();
        imported++;
      } catch {
        skipped++;
      }
    }
  });

  return { imported, skipped, errors };
}

// ---------------------------------------------------------------------------
// Mode 2: Foreign CSV — column mapping
// ---------------------------------------------------------------------------

export type ColumnMapping = {
  date: string;
  odometer: string;
  volume: string;
  pricePerUnit?: string;
  totalCost?: string;
  fuelGrade?: string;
  notes?: string;
};

export type ParsedPreview = {
  headers: string[];
  rows: Record<string, string>[];
};

export function parseCsvPreview(text: string): ParsedPreview {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    preview: 5,
  });
  return { headers: result.meta.fields ?? [], rows: result.data };
}

export function autoDetectMapping(headers: string[]): Partial<ColumnMapping> {
  const lower = headers.map((h) => h.toLowerCase());
  const find = (candidates: string[]) =>
    headers[
      candidates.map((c) => lower.findIndex((h) => h.includes(c))).find((i) => i >= 0) ?? -1
    ] ?? undefined;

  return {
    date: find(['date', 'datum', 'time']),
    odometer: find(['odo', 'km', 'mileage', 'odometer', 'distance']),
    volume: find(['litre', 'liter', 'volume', 'qty', 'quantity', 'fuel', 'litres']),
    pricePerUnit: find(['price', 'rate', 'cost_per', 'per_unit', 'ppl']),
    totalCost: find(['total', 'amount', 'spend', 'cost']),
    fuelGrade: find(['grade', 'type', 'fuel_type']),
    notes: find(['note', 'comment', 'remark']),
  };
}

export type ForeignImportOptions = {
  vehicleId: string;
  mapping: ColumnMapping;
  markAllFullTank: boolean;
  calculatePriceFromTotal: boolean;
  dateFormat: 'ISO' | 'DD/MM/YYYY' | 'MM/DD/YYYY';
};

function parseDate(raw: string, format: ForeignImportOptions['dateFormat']): number | null {
  if (!raw) return null;
  try {
    if (format === 'ISO') return new Date(raw).getTime();
    const parts = raw.split(/[\/\-\.]/);
    if (parts.length !== 3) return null;
    const [a, b, c] = parts.map(Number);
    if (format === 'DD/MM/YYYY') return new Date(c, b - 1, a).getTime();
    if (format === 'MM/DD/YYYY') return new Date(c, a - 1, b).getTime();
    return null;
  } catch {
    return null;
  }
}

export async function importForeignCsv(
  text: string,
  options: ForeignImportOptions,
): Promise<ImportSummary> {
  const result = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
  const rows = result.data;

  let imported = 0;
  let skipped = 0;
  const errors: ImportSummary['errors'] = [];

  await withTransaction(async (tx) => {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2; // 1-indexed + header

      const dateMs = parseDate(row[options.mapping.date] ?? '', options.dateFormat);
      const odometer = parseFloat(row[options.mapping.odometer] ?? '');
      let volume = parseFloat(row[options.mapping.volume] ?? '');

      let pricePerUnit: number | undefined;
      let totalCost: number | undefined;

      const parseMoney = (val: string) => {
        if (!val) return undefined;
        const cleaned = val.replace(/[^0-9.-]+/g, '');
        return cleaned ? parseFloat(cleaned) : undefined;
      };

      if (options.mapping.pricePerUnit) {
        pricePerUnit = parseMoney(row[options.mapping.pricePerUnit] ?? '');
      }
      if (options.mapping.totalCost) {
        totalCost = parseMoney(row[options.mapping.totalCost] ?? '');
      }

      if (!volume && totalCost && pricePerUnit) {
        volume = Math.round(((totalCost * 100) / pricePerUnit) * 100) / 100;
      }

      if (options.calculatePriceFromTotal && totalCost && volume && !pricePerUnit) {
        pricePerUnit = (totalCost * 100) / volume;
      }
      if (!totalCost && pricePerUnit && volume) {
        totalCost = Math.round((pricePerUnit / 100) * volume * 100) / 100;
      }

      // Validate required fields
      if (!dateMs || isNaN(dateMs)) {
        errors.push({ row: rowNum, reason: 'Invalid or missing date' });
        continue;
      }
      if (isNaN(odometer) || odometer <= 0) {
        errors.push({ row: rowNum, reason: 'Odometer must be a positive number' });
        continue;
      }
      if (isNaN(volume) || volume <= 0) {
        errors.push({ row: rowNum, reason: 'Volume must be a positive number' });
        continue;
      }
      if (!pricePerUnit || isNaN(pricePerUnit) || pricePerUnit <= 0) {
        errors.push({ row: rowNum, reason: 'Could not determine price per unit' });
        continue;
      }
      if (!totalCost || isNaN(totalCost) || totalCost <= 0) {
        errors.push({ row: rowNum, reason: 'Could not determine total cost' });
        continue;
      }

      // Check for duplicates
      const existing = await tx
        .select({ id: fillUps.id })
        .from(fillUps)
        .where(
          and(
            eq(fillUps.vehicleId, options.vehicleId),
            eq(fillUps.date, dateMs),
            eq(fillUps.odometer, odometer),
          ),
        )
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await tx.insert(fillUps).values({
          id: generateId(),
          vehicleId: options.vehicleId,
          date: dateMs,
          odometer,
          volume,
          pricePerUnit,
          totalCost,
          isFullTank: options.markAllFullTank,
          missedPreviousFill: false,
          stationId: null,
          fuelGrade: options.mapping.fuelGrade ? row[options.mapping.fuelGrade] || null : null,
          notes: options.mapping.notes ? row[options.mapping.notes] || null : null,
          location: null,
          createdAt: Date.now(),
        });
        imported++;
      } catch {
        errors.push({ row: rowNum, reason: 'Database insert failed (possible duplicate)' });
        skipped++;
      }
    }
  });

  return { imported, skipped, errors };
}
