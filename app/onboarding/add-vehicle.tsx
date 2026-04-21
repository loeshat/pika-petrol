import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VehicleForm } from '@/features/vehicles/components/VehicleForm';
import { useCreateVehicle } from '@/features/vehicles/api';
import { useOnboardingStore } from '@/stores/onboardingStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { tokens } from '@/theme/tokens';
import type { VehicleFormValues } from '@/features/vehicles/schema';

export default function OnboardingAddVehicleScreen() {
  const router = useRouter();
  const { mutateAsync: createVehicle } = useCreateVehicle();
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);
  const setActiveVehicleId = useSettingsStore((s) => s.setActiveVehicleId);

  async function handleSubmit(values: VehicleFormValues) {
    const vehicleId = await createVehicle(values);
    setActiveVehicleId(vehicleId);
    completeOnboarding();
    router.replace('/(tabs)/dashboard');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>Add your vehicle</Text>
        <Text style={styles.subtitle}>You can always add more vehicles later.</Text>
      </View>
      <VehicleForm onSubmit={handleSubmit} submitLabel="Let's Go!" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  header: {
    paddingHorizontal: tokens.spacing.lg,
    paddingTop: tokens.spacing.lg,
    paddingBottom: tokens.spacing.sm,
  },
  title: {
    fontFamily: tokens.font.display,
    fontSize: 28,
    color: tokens.color.text,
  },
  subtitle: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    color: tokens.color.textMuted,
    marginTop: tokens.spacing.xs,
  },
});
