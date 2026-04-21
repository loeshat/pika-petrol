import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VehicleForm } from '@/features/vehicles/components/VehicleForm';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import {
  useVehicle,
  useUpdateVehicle,
  useArchiveVehicle,
  useUnarchiveVehicle,
} from '@/features/vehicles/api';
import { tokens } from '@/theme/tokens';
import type { VehicleFormValues } from '@/features/vehicles/schema';

export default function EditVehicleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: vehicle, isLoading, isError } = useVehicle(id);
  const { mutateAsync: updateVehicle } = useUpdateVehicle();
  const { mutateAsync: archiveVehicle } = useArchiveVehicle();
  const { mutateAsync: unarchiveVehicle } = useUnarchiveVehicle();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.container}>
          <CardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !vehicle) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <EmptyState
          mood="sad"
          title="Vehicle not found"
          description="This vehicle may have been deleted."
        />
      </SafeAreaView>
    );
  }

  async function handleSubmit(values: VehicleFormValues) {
    await updateVehicle({ id, values });
    router.back();
  }

  function handleArchive() {
    Alert.alert(
      vehicle!.archivedAt ? 'Unarchive Vehicle' : 'Archive Vehicle',
      vehicle!.archivedAt
        ? `Make "${vehicle!.name}" active again?`
        : `Archive "${vehicle!.name}"? You won't see it in the active list, but history is preserved.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: vehicle!.archivedAt ? 'Unarchive' : 'Archive',
          style: vehicle!.archivedAt ? 'default' : 'destructive',
          onPress: async () => {
            if (vehicle!.archivedAt) {
              await unarchiveVehicle(id);
            } else {
              await archiveVehicle(id);
            }
            router.back();
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <VehicleForm
        defaultValues={{
          name: vehicle.name,
          make: vehicle.make,
          model: vehicle.model,
          year: vehicle.year,
          fuelType: vehicle.fuelType as VehicleFormValues['fuelType'],
          tankCapacity: vehicle.tankCapacity,
          odometerUnit: vehicle.odometerUnit as VehicleFormValues['odometerUnit'],
          volumeUnit: vehicle.volumeUnit as VehicleFormValues['volumeUnit'],
          currency: vehicle.currency,
        }}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
      />
      <View style={styles.archiveContainer}>
        <Button
          label={vehicle.archivedAt ? 'Unarchive Vehicle' : 'Archive Vehicle'}
          variant={vehicle.archivedAt ? 'secondary' : 'ghost'}
          onPress={handleArchive}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  container: { flex: 1, padding: tokens.spacing.lg },
  archiveContainer: { padding: tokens.spacing.lg, paddingTop: 0 },
});
