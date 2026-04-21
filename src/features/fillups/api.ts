/**
 * Fill-up data access layer — TanStack Query hooks over Drizzle.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eq, desc, and } from 'drizzle-orm';
import { db } from '@/db/client';
import { fillUps } from '@/db/schema';
import { generateId } from '@/lib/uuid';
import type { FillUpFormValues } from './schema';
import type { FillUp } from '@/db/schema';

export const FILLUPS_KEY = ['fillups'] as const;

export function useFillUps(vehicleId: string) {
  return useQuery({
    queryKey: [...FILLUPS_KEY, vehicleId],
    queryFn: async () => {
      const rows = await db
        .select()
        .from(fillUps)
        .where(eq(fillUps.vehicleId, vehicleId))
        .orderBy(desc(fillUps.date));
      return rows as FillUp[];
    },
    enabled: !!vehicleId,
  });
}

export function useFillUp(id: string) {
  return useQuery({
    queryKey: [...FILLUPS_KEY, 'detail', id],
    queryFn: async () => {
      const rows = await db.select().from(fillUps).where(eq(fillUps.id, id));
      return rows[0] ?? null;
    },
    enabled: !!id,
  });
}

export function useLastFillUp(vehicleId: string) {
  return useQuery({
    queryKey: [...FILLUPS_KEY, vehicleId, 'last'],
    queryFn: async () => {
      const rows = await db
        .select()
        .from(fillUps)
        .where(eq(fillUps.vehicleId, vehicleId))
        .orderBy(desc(fillUps.date))
        .limit(1);
      return rows[0] ?? null;
    },
    enabled: !!vehicleId,
  });
}

export function useCreateFillUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: FillUpFormValues) => {
      const id = generateId();
      const now = Date.now();
      await db.insert(fillUps).values({
        id,
        vehicleId: values.vehicleId,
        date: values.date,
        odometer: values.odometer,
        volume: values.volume,
        pricePerUnit: values.pricePerUnit,
        totalCost: values.totalCost,
        isFullTank: values.isFullTank,
        missedPreviousFill: values.missedPreviousFill,
        stationId: values.stationId,
        fuelGrade: values.fuelGrade,
        notes: values.notes,
        location: values.location ? JSON.stringify(values.location) : null,
        createdAt: now,
      });
      return id;
    },
    onSuccess: (_id, vars) => {
      void qc.invalidateQueries({ queryKey: [...FILLUPS_KEY, vars.vehicleId] });
    },
  });
}

export function useUpdateFillUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Partial<FillUpFormValues> }) => {
      // location is stored as a JSON string in SQLite; serialise before update
      const { location, ...rest } = values;
      const dbUpdate: Record<string, unknown> = { ...rest };
      if ('location' in values) {
        dbUpdate.location = location ? JSON.stringify(location) : null;
      }
      await db.update(fillUps).set(dbUpdate).where(eq(fillUps.id, id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: FILLUPS_KEY });
    },
  });
}

export function useDeleteFillUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await db.delete(fillUps).where(eq(fillUps.id, id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: FILLUPS_KEY });
    },
  });
}
