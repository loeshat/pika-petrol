import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VehicleForm } from '@/features/vehicles/components/VehicleForm';
import { useCreateVehicle } from '@/features/vehicles/api';
import { tokens } from '@/theme/tokens';
import type { VehicleFormValues } from '@/features/vehicles/schema';
import { useSettingsStore } from '@/stores/settingsStore';

export default function NewVehicleScreen() {
  const router = useRouter();
  const { mutateAsync: createVehicle } = useCreateVehicle();
  const setActiveVehicleId = useSettingsStore((s) => s.setActiveVehicleId);

  async function handleSubmit(values: VehicleFormValues) {
    const newId = await createVehicle(values);
    setActiveVehicleId(newId);
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <VehicleForm onSubmit={handleSubmit} submitLabel="Add Vehicle" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
});
