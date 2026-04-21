import { sqliteTable, text, real, integer, index } from 'drizzle-orm/sqlite-core';

// ---------------------------------------------------------------------------
// Vehicles
// ---------------------------------------------------------------------------
export const vehicles = sqliteTable('vehicles', {
  id: text('id').primaryKey(), // client-generated UUID
  name: text('name').notNull(),
  make: text('make').notNull(),
  model: text('model').notNull(),
  year: integer('year').notNull(),
  fuelType: text('fuel_type', {
    enum: ['petrol_91', 'petrol_95', 'petrol_98', 'e10', 'diesel', 'lpg', 'ev'],
  }).notNull(),
  tankCapacity: real('tank_capacity').notNull(), // litres
  odometerUnit: text('odometer_unit', { enum: ['km', 'mi'] })
    .notNull()
    .default('km'),
  volumeUnit: text('volume_unit', { enum: ['L', 'gal_us', 'gal_uk'] })
    .notNull()
    .default('L'),
  currency: text('currency').notNull().default('AUD'), // ISO 4217
  createdAt: integer('created_at', { mode: 'number' }).notNull(), // unix ms
  archivedAt: integer('archived_at', { mode: 'number' }), // null = active
});

// ---------------------------------------------------------------------------
// Stations
// ---------------------------------------------------------------------------
export const stations = sqliteTable('stations', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  brand: text('brand'), // "BP", "Shell", "7-Eleven"
  latitude: real('latitude'),
  longitude: real('longitude'),
  address: text('address'),
  createdAt: integer('created_at', { mode: 'number' }).notNull(),
});

// ---------------------------------------------------------------------------
// Fill-Ups
// ---------------------------------------------------------------------------
export const fillUps = sqliteTable(
  'fill_ups',
  {
    id: text('id').primaryKey(),
    vehicleId: text('vehicle_id')
      .notNull()
      .references(() => vehicles.id, { onDelete: 'cascade' }),
    date: integer('date', { mode: 'number' }).notNull(), // unix ms
    odometer: real('odometer').notNull(), // in vehicle's odometerUnit
    volume: real('volume').notNull(), // in vehicle's volumeUnit
    pricePerUnit: real('price_per_unit').notNull(),
    totalCost: real('total_cost').notNull(), // stored redundantly for rounding safety
    isFullTank: integer('is_full_tank', { mode: 'boolean' }).notNull().default(true),
    missedPreviousFill: integer('missed_previous_fill', { mode: 'boolean' })
      .notNull()
      .default(false),
    stationId: text('station_id').references(() => stations.id, { onDelete: 'set null' }),
    fuelGrade: text('fuel_grade'), // "98", "Diesel", etc.
    notes: text('notes'),
    // Stored as JSON string: '{"lat":33.8688,"lng":151.2093}'
    location: text('location'),
    createdAt: integer('created_at', { mode: 'number' }).notNull(),
  },
  (table) => ({
    // Primary query pattern: all fill-ups for a vehicle, newest first
    vehicleDateIdx: index('fill_ups_vehicle_date_idx').on(table.vehicleId, table.date),
    // For consumption chain algorithm: find full-tank fills
    vehicleFullTankIdx: index('fill_ups_vehicle_full_tank_idx').on(
      table.vehicleId,
      table.isFullTank,
    ),
  }),
);

// ---------------------------------------------------------------------------
// Types (inferred from Drizzle schema — source of truth)
// ---------------------------------------------------------------------------
export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
export type Station = typeof stations.$inferSelect;
export type NewStation = typeof stations.$inferInsert;
export type FillUp = typeof fillUps.$inferSelect;
export type NewFillUp = typeof fillUps.$inferInsert;
