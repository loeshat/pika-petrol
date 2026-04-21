/**
 * Hero form for logging a fill-up.
 * Target: under 10 seconds for a returning user.
 * Auto-fills: date (today), last odometer, last price at same station.
 */
import React, { useEffect } from 'react';
import { View, Text, Switch, StyleSheet, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { tokens } from '@/theme/tokens';
import { CreateFillUpSchema } from '../schema';
import type { FillUpFormValues } from '../schema';

interface FillUpFormProps {
  vehicleId: string;
  defaultValues?: Partial<FillUpFormValues>;
  lastOdometer?: number;
  onSubmit: (values: FillUpFormValues) => Promise<void> | void;
  submitLabel?: string;
}

export function FillUpForm({
  vehicleId,
  defaultValues,
  lastOdometer,
  onSubmit,
  submitLabel = 'Save Fill-Up',
}: FillUpFormProps) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FillUpFormValues>({
    resolver: zodResolver(CreateFillUpSchema),
    defaultValues: {
      vehicleId,
      date: Date.now(),
      isFullTank: true,
      missedPreviousFill: false,
      stationId: null,
      fuelGrade: null,
      notes: null,
      location: null,
      ...defaultValues,
    },
  });

  const volume = watch('volume');
  const pricePerUnit = watch('pricePerUnit');
  const isFullTank = watch('isFullTank');

  // Auto-compute total cost when volume or price changes
  useEffect(() => {
    if (volume && pricePerUnit) {
      const total = Math.round(volume * pricePerUnit * 100) / 100;
      setValue('totalCost', total);
    }
  }, [volume, pricePerUnit, setValue]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Odometer */}
      <Controller
        control={control}
        name="odometer"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Odometer"
            placeholder={lastOdometer ? String(lastOdometer) : '45000'}
            value={value ? String(value) : ''}
            onChangeText={(t) => onChange(parseFloat(t) || 0)}
            onBlur={onBlur}
            keyboardType="numeric"
            errorMessage={errors.odometer?.message}
            helperText={lastOdometer ? `Last: ${lastOdometer.toLocaleString()} km` : undefined}
            accessibilityLabel="Current odometer reading"
          />
        )}
      />

      {/* Volume + Price side by side */}
      <View style={styles.row}>
        <View style={styles.flex1}>
          <Controller
            control={control}
            name="volume"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Volume (L)"
                placeholder="40.0"
                value={value ? String(value) : ''}
                onChangeText={(t) => onChange(parseFloat(t) || 0)}
                onBlur={onBlur}
                keyboardType="numeric"
                errorMessage={errors.volume?.message}
                accessibilityLabel="Volume in litres"
              />
            )}
          />
        </View>
        <View style={styles.spacer} />
        <View style={styles.flex1}>
          <Controller
            control={control}
            name="pricePerUnit"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Price / L"
                placeholder="1.799"
                value={value ? String(value) : ''}
                onChangeText={(t) => onChange(parseFloat(t) || 0)}
                onBlur={onBlur}
                keyboardType="numeric"
                errorMessage={errors.pricePerUnit?.message}
                accessibilityLabel="Price per litre"
              />
            )}
          />
        </View>
      </View>

      {/* Total cost */}
      <Controller
        control={control}
        name="totalCost"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Total Cost ($)"
            placeholder="72.00"
            value={value ? String(value) : ''}
            onChangeText={(t) => onChange(parseFloat(t) || 0)}
            onBlur={onBlur}
            keyboardType="numeric"
            errorMessage={errors.totalCost?.message}
            helperText="Auto-calculated — tap to override"
            accessibilityLabel="Total cost"
          />
        )}
      />

      {/* Full tank toggle */}
      <View style={styles.toggleRow}>
        <View style={styles.toggleLabel}>
          <Text style={styles.labelText}>Full tank</Text>
          <Text style={styles.labelSubtext}>
            {isFullTank ? 'Efficiency will be calculated' : 'Volume accumulated, chain stays open'}
          </Text>
        </View>
        <Controller
          control={control}
          name="isFullTank"
          render={({ field: { onChange, value } }) => (
            <Switch
              value={value}
              onValueChange={onChange}
              trackColor={{ false: tokens.color.border, true: tokens.color.primary }}
              thumbColor={tokens.color.surface}
              accessibilityLabel="Full tank toggle"
            />
          )}
        />
      </View>

      {/* Missed previous fill (only visible when full tank) */}
      {isFullTank && (
        <View style={styles.toggleRow}>
          <View style={styles.toggleLabel}>
            <Text style={styles.labelText}>Missed a previous fill?</Text>
            <Text style={styles.labelSubtext}>Breaks the efficiency chain</Text>
          </View>
          <Controller
            control={control}
            name="missedPreviousFill"
            render={({ field: { onChange, value } }) => (
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ false: tokens.color.border, true: tokens.color.warning }}
                thumbColor={tokens.color.surface}
                accessibilityLabel="Missed previous fill toggle"
              />
            )}
          />
        </View>
      )}

      {/* Fuel grade */}
      <Controller
        control={control}
        name="fuelGrade"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Fuel Grade (optional)"
            placeholder="95"
            value={value ?? ''}
            onChangeText={(t) => onChange(t || null)}
            onBlur={onBlur}
            errorMessage={errors.fuelGrade?.message}
            accessibilityLabel="Fuel grade"
          />
        )}
      />

      {/* Notes */}
      <Controller
        control={control}
        name="notes"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Notes (optional)"
            placeholder="Any comments about this fill-up..."
            value={value ?? ''}
            onChangeText={(t) => onChange(t || null)}
            onBlur={onBlur}
            multiline
            numberOfLines={3}
            errorMessage={errors.notes?.message}
            accessibilityLabel="Notes"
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
  scroll: { flex: 1, backgroundColor: tokens.color.bg },
  content: { padding: tokens.spacing.lg, gap: tokens.spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex1: { flex: 1 },
  spacer: { width: tokens.spacing.sm },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: tokens.color.surface,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  toggleLabel: { flex: 1, marginRight: tokens.spacing.sm },
  labelText: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    color: tokens.color.text,
    fontWeight: '600',
  },
  labelSubtext: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    color: tokens.color.textMuted,
    marginTop: 2,
  },
  submitButton: { marginTop: tokens.spacing.xl },
});
