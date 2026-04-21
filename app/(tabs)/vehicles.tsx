import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Plus } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VehicleCard } from '@/features/vehicles/components/VehicleCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/theme/tokens';
import { useVehicles } from '@/features/vehicles/api';
import type { Vehicle } from '@/db/schema';

export default function VehiclesScreen() {
  const router = useRouter();
  const { data: vehicleList, isLoading, isError } = useVehicles(true);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.container}>
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <EmptyState
          mood="sad"
          title="Couldn't load vehicles"
          description="Something went wrong. Try restarting the app."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlashList
        data={vehicleList ?? []}
        keyExtractor={(item) => item.id}
        estimatedItemSize={88}
        contentContainerStyle={styles.list}
        renderItem={({ item }: { item: Vehicle }) => (
          <VehicleCard vehicle={item} onPress={() => router.push(`/vehicle/${item.id}`)} />
        )}
        ListEmptyComponent={
          <EmptyState
            mood="neutral"
            title="No vehicles yet"
            description="Add your first vehicle to start tracking fuel costs."
            ctaLabel="Add Vehicle"
            onCta={() => router.push('/vehicle/new')}
          />
        }
      />
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/vehicle/new')}
        accessibilityLabel="Add vehicle"
        accessibilityRole="button"
      >
        <Plus size={28} color={tokens.color.textInverse} weight="bold" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  container: { flex: 1, padding: tokens.spacing.lg },
  list: { padding: tokens.spacing.lg },
  fab: {
    position: 'absolute',
    bottom: tokens.spacing['2xl'],
    right: tokens.spacing.lg,
    width: 56,
    height: 56,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: tokens.shadow.card.shadowColor,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
