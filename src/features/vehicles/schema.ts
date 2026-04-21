import { z } from 'zod';

const FUEL_TYPES = ['petrol_91', 'petrol_95', 'petrol_98', 'e10', 'diesel', 'lpg', 'ev'] as const;
const ODOMETER_UNITS = ['km', 'mi'] as const;
const VOLUME_UNITS = ['L', 'gal_us', 'gal_uk'] as const;

export const VehicleSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Name is required').max(50),
  make: z.string().min(1, 'Make is required').max(50),
  model: z.string().min(1, 'Model is required').max(50),
  year: z
    .number()
    .int()
    .min(1886, 'Year must be 1886 or later')
    .max(new Date().getFullYear() + 1, 'Year cannot be in the future'),
  fuelType: z.enum(FUEL_TYPES),
  tankCapacity: z.number().positive('Tank capacity must be positive'),
  odometerUnit: z.enum(ODOMETER_UNITS),
  volumeUnit: z.enum(VOLUME_UNITS),
  currency: z.string().min(3).max(3),
  createdAt: z.number().int(),
  archivedAt: z.number().int().nullable(),
});

export const CreateVehicleSchema = VehicleSchema.omit({
  id: true,
  createdAt: true,
  archivedAt: true,
}).extend({
  // Defaults for the create form
  odometerUnit: z.enum(ODOMETER_UNITS).default('km'),
  volumeUnit: z.enum(VOLUME_UNITS).default('L'),
  currency: z.string().min(3).max(3).default('AUD'),
});

export const UpdateVehicleSchema = CreateVehicleSchema.partial();

export type VehicleFormValues = z.infer<typeof CreateVehicleSchema>;
export type FuelType = (typeof FUEL_TYPES)[number];
export type OdometerUnit = (typeof ODOMETER_UNITS)[number];
export type VolumeUnit = (typeof VOLUME_UNITS)[number];

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  petrol_91: 'Unleaded 91',
  petrol_95: 'Premium 95',
  petrol_98: 'Premium 98',
  e10: 'E10',
  diesel: 'Diesel',
  lpg: 'LPG',
  ev: 'Electric',
};
