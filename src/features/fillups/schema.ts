import { z } from 'zod';

export const FillUpSchema = z.object({
  id: z.string().uuid(),
  vehicleId: z.string().uuid(),
  date: z.number().int().positive(),
  odometer: z.number().positive('Odometer must be positive'),
  volume: z.number().positive('Volume must be positive'),
  pricePerUnit: z.number().positive('Price must be positive'),
  totalCost: z.number().positive('Total cost must be positive'),
  isFullTank: z.boolean().default(true),
  missedPreviousFill: z.boolean().default(false),
  stationId: z.string().uuid().nullable().default(null),
  fuelGrade: z.string().max(20).nullable().default(null),
  notes: z.string().max(500).nullable().default(null),
  location: z.object({ lat: z.number(), lng: z.number() }).nullable().default(null),
  createdAt: z.number().int(),
});

export const CreateFillUpSchema = FillUpSchema.omit({
  id: true,
  createdAt: true,
}).extend({
  date: z
    .number()
    .int()
    .positive()
    .default(() => Date.now()),
  isFullTank: z.boolean().default(true),
  missedPreviousFill: z.boolean().default(false),
});

export type FillUpFormValues = z.infer<typeof CreateFillUpSchema>;
