/**
 * Vehicle data access layer — TanStack Query hooks over Drizzle.
 * All mutations invalidate the vehicles query so UI stays reactive.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eq, isNull, isNotNull } from 'drizzle-orm';
import { db } from '@/db/client';
import { vehicles } from '@/db/schema';
import { generateId } from '@/lib/uuid';
import type { VehicleFormValues } from './schema';
import type { Vehicle } from '@/db/schema';

export const VEHICLES_KEY = ['vehicles'] as const;

export function useVehicles(includeArchived = false) {
  return useQuery({
    queryKey: [...VEHICLES_KEY, { includeArchived }],
    queryFn: async () => {
      const rows = includeArchived
        ? await db.select().from(vehicles)
        : await db.select().from(vehicles).where(isNull(vehicles.archivedAt));
      return rows as Vehicle[];
    },
  });
}

export function useVehicle(id: string) {
  return useQuery({
    queryKey: [...VEHICLES_KEY, id],
    queryFn: async () => {
      const rows = await db.select().from(vehicles).where(eq(vehicles.id, id));
      return rows[0] ?? null;
    },
    enabled: !!id,
  });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: VehicleFormValues) => {
      const id = generateId();
      const now = Date.now();
      await db.insert(vehicles).values({
        id,
        name: values.name,
        make: values.make,
        model: values.model,
        year: values.year,
        fuelType: values.fuelType,
        tankCapacity: values.tankCapacity,
        odometerUnit: values.odometerUnit,
        volumeUnit: values.volumeUnit,
        currency: values.currency,
        createdAt: now,
        archivedAt: null,
      });
      return id;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: VEHICLES_KEY });
    },
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Partial<VehicleFormValues> }) => {
      await db.update(vehicles).set(values).where(eq(vehicles.id, id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: VEHICLES_KEY });
    },
  });
}

export function useArchiveVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await db.update(vehicles).set({ archivedAt: Date.now() }).where(eq(vehicles.id, id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: VEHICLES_KEY });
    },
  });
}

export function useUnarchiveVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await db.update(vehicles).set({ archivedAt: null }).where(eq(vehicles.id, id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: VEHICLES_KEY });
    },
  });
}
