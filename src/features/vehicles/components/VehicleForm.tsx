import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { tokens } from '@/theme/tokens';
import { CreateVehicleSchema, FUEL_TYPE_LABELS } from '../schema';
import type { VehicleFormValues, FuelType, OdometerUnit, VolumeUnit } from '../schema';

interface VehicleFormProps {
  defaultValues?: Partial<VehicleFormValues>;
  onSubmit: (values: VehicleFormValues) => Promise<void> | void;
  submitLabel?: string;
}

const FUEL_TYPES: FuelType[] = [
  'petrol_91',
  'petrol_95',
  'petrol_98',
  'e10',
  'diesel',
  'lpg',
  'ev',
];
const ODO_UNITS: OdometerUnit[] = ['km', 'mi'];
const VOL_UNITS: VolumeUnit[] = ['L', 'gal_us', 'gal_uk'];
const VOL_UNIT_LABELS: Record<VolumeUnit, string> = {
  L: 'Litres',
  gal_us: 'US Gal',
  gal_uk: 'UK Gal',
};

const CURRENT_YEAR = new Date().getFullYear();

export function VehicleForm({
  defaultValues,
  onSubmit,
  submitLabel = 'Save Vehicle',
}: VehicleFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(CreateVehicleSchema),
    defaultValues: {
      odometerUnit: 'km',
      volumeUnit: 'L',
      currency: 'AUD',
      fuelType: 'petrol_95',
      ...defaultValues,
    },
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Nickname"
            placeholder="e.g. Daily Driver"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={errors.name?.message}
            accessibilityLabel="Vehicle nickname"
          />
        )}
      />

      <View style={styles.row}>
        <View style={styles.flex1}>
          <Controller
            control={control}
            name="make"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Make"
                placeholder="Toyota"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={errors.make?.message}
                accessibilityLabel="Vehicle make"
              />
            )}
          />
        </View>
        <View style={styles.spacer} />
        <View style={styles.flex1}>
          <Controller
            control={control}
            name="model"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Model"
                placeholder="Corolla"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={errors.model?.message}
                accessibilityLabel="Vehicle model"
              />
            )}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.flex1}>
          <Controller
            control={control}
            name="year"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Year"
                placeholder={String(CURRENT_YEAR)}
                value={value ? String(value) : ''}
                onChangeText={(t) => onChange(parseInt(t, 10) || 0)}
                onBlur={onBlur}
                keyboardType="numeric"
                errorMessage={errors.year?.message}
                accessibilityLabel="Vehicle year"
              />
            )}
          />
        </View>
        <View style={styles.spacer} />
        <View style={styles.flex1}>
          <Controller
            control={control}
            name="tankCapacity"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Tank (L)"
                placeholder="50"
                value={value ? String(value) : ''}
                onChangeText={(t) => onChange(parseFloat(t) || 0)}
                onBlur={onBlur}
                keyboardType="numeric"
                errorMessage={errors.tankCapacity?.message}
                accessibilityLabel="Tank capacity in litres"
              />
            )}
          />
        </View>
      </View>

      <Text style={styles.sectionLabel} accessibilityRole="header">
        Fuel Type
      </Text>
      <Controller
        control={control}
        name="fuelType"
        render={({ field: { onChange, value } }) => (
          <View style={styles.chipRow}>
            {FUEL_TYPES.map((ft) => (
              <Chip
                key={ft}
                label={FUEL_TYPE_LABELS[ft]}
                selected={value === ft}
                onPress={() => onChange(ft)}
                style={styles.chip}
              />
            ))}
          </View>
        )}
      />

      <Text style={styles.sectionLabel} accessibilityRole="header">
        Distance Unit
      </Text>
      <Controller
        control={control}
        name="odometerUnit"
        render={({ field: { onChange, value } }) => (
          <View style={styles.chipRow}>
            {ODO_UNITS.map((u) => (
              <Chip
                key={u}
                label={u}
                selected={value === u}
                onPress={() => onChange(u)}
                style={styles.chip}
              />
            ))}
          </View>
        )}
      />

      <Text style={styles.sectionLabel} accessibilityRole="header">
        Volume Unit
      </Text>
      <Controller
        control={control}
        name="volumeUnit"
        render={({ field: { onChange, value } }) => (
          <View style={styles.chipRow}>
            {VOL_UNITS.map((u) => (
              <Chip
                key={u}
                label={VOL_UNIT_LABELS[u]}
                selected={value === u}
                onPress={() => onChange(u)}
                style={styles.chip}
              />
            ))}
          </View>
        )}
      />

      <Controller
        control={control}
        name="currency"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Currency (ISO code)"
            placeholder="AUD"
            value={value}
            onChangeText={(t) => onChange(t.toUpperCase())}
            onBlur={onBlur}
            autoCapitalize="characters"
            maxLength={3}
            errorMessage={errors.currency?.message}
            accessibilityLabel="Currency code"
          />
        )}
      />

      <Button
        label={submitLabel}
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        style={styles.submitButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: tokens.color.bg },
  content: { padding: tokens.spacing.lg, gap: tokens.spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex1: { flex: 1 },
  spacer: { width: tokens.spacing.sm },
  sectionLabel: {
    fontFamily: tokens.font.body,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.color.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: tokens.spacing.xs,
    marginTop: tokens.spacing.sm,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  chip: { marginBottom: tokens.spacing.xs },
  submitButton: { marginTop: tokens.spacing.xl },
});
