import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FillUpForm } from '@/features/fillups/components/FillUpForm';
import { useCreateFillUp, useLastFillUp } from '@/features/fillups/api';
import { useSettingsStore } from '@/stores/settingsStore';
import { tokens } from '@/theme/tokens';
import type { FillUpFormValues } from '@/features/fillups/schema';

export default function NewFillUpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ vehicleId?: string }>();
  const activeVehicleId = useSettingsStore((s) => s.activeVehicleId);
  const vehicleId = params.vehicleId ?? activeVehicleId ?? '';

  const { mutateAsync: createFillUp } = useCreateFillUp();
  const { data: lastFillUp } = useLastFillUp(vehicleId);

  async function handleSubmit(values: FillUpFormValues) {
    await createFillUp(values);
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FillUpForm
        vehicleId={vehicleId}
        lastOdometer={lastFillUp?.odometer}
        onSubmit={handleSubmit}
        submitLabel="Log Fill-Up"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
});
