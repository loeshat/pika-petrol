import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Car } from 'phosphor-react-native';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { tokens } from '@/theme/tokens';
import { FUEL_TYPE_LABELS } from '../schema';
import type { Vehicle } from '@/db/schema';

interface VehicleCardProps {
  vehicle: Vehicle;
  onPress?: () => void;
}

export function VehicleCard({ vehicle, onPress }: VehicleCardProps) {
  const isArchived = vehicle.archivedAt !== null;

  return (
    <Card
      onPress={onPress}
      style={styles.card}
      accessibilityLabel={`${vehicle.name}, ${vehicle.make} ${vehicle.model}`}
    >
      <View style={styles.row}>
        <View style={styles.iconContainer}>
          <Car
            size={28}
            color={isArchived ? tokens.color.textMuted : tokens.color.primary}
            weight="fill"
          />
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, isArchived && styles.archived]}>{vehicle.name}</Text>
            {isArchived && <Badge label="Archived" variant="neutral" style={styles.badge} />}
          </View>
          <Text style={styles.subtitle}>
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Text>
          <Text style={styles.meta}>
            {FUEL_TYPE_LABELS[vehicle.fuelType as keyof typeof FUEL_TYPE_LABELS] ??
              vehicle.fuelType}
            {'  ·  '}
            {vehicle.tankCapacity}L tank
            {'  ·  '}
            {vehicle.odometerUnit}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: tokens.spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: tokens.spacing.md,
  },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  name: {
    fontFamily: tokens.font.body,
    fontSize: 16,
    fontWeight: '700',
    color: tokens.color.text,
  },
  archived: { color: tokens.color.textMuted },
  badge: { marginLeft: tokens.spacing.xs },
  subtitle: {
    fontFamily: tokens.font.body,
    fontSize: 14,
    color: tokens.color.textMuted,
    marginTop: 2,
  },
  meta: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    color: tokens.color.textMuted,
    marginTop: 2,
  },
});
