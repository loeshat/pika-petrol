import React from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FillUpForm } from '@/features/fillups/components/FillUpForm';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useFillUp, useUpdateFillUp } from '@/features/fillups/api';
import { tokens } from '@/theme/tokens';
import type { FillUpFormValues } from '@/features/fillups/schema';

export default function EditFillUpScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: fillUp, isLoading, isError } = useFillUp(id);
  const { mutateAsync: updateFillUp } = useUpdateFillUp();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <CardSkeleton />
      </SafeAreaView>
    );
  }

  if (isError || !fillUp) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <EmptyState
          mood="sad"
          title="Fill-up not found"
          description="This record may have been deleted."
        />
      </SafeAreaView>
    );
  }

  async function handleSubmit(values: FillUpFormValues) {
    await updateFillUp({ id, values });
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FillUpForm
        vehicleId={fillUp.vehicleId}
        defaultValues={{
          vehicleId: fillUp.vehicleId,
          date: fillUp.date,
          odometer: fillUp.odometer,
          volume: fillUp.volume,
          pricePerUnit: fillUp.pricePerUnit,
          totalCost: fillUp.totalCost,
          isFullTank: fillUp.isFullTank,
          missedPreviousFill: fillUp.missedPreviousFill,
          stationId: fillUp.stationId,
          fuelGrade: fillUp.fuelGrade,
          notes: fillUp.notes,
          location: fillUp.location ? JSON.parse(fillUp.location as string) : null,
        }}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
});
