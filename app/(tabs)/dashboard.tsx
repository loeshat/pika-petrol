import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowUp, ArrowDown, Minus, Plus } from 'phosphor-react-native';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/theme/tokens';
import { formatDisplayDate } from '@/lib/date';
import { formatCurrency } from '@/lib/currency';
import {
  useLastFillUpSummary,
  useConsumptionTrend,
  useMonthlyCostSummary,
  useDistanceThisMonth,
  useNextFillForecast,
} from '@/features/analytics/hooks';
import { useVehicle } from '@/features/vehicles/api';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/components/ui/Button';
import { PETROL_CSV } from '@/features/csv/devPetrolData';
import { importForeignCsv } from '@/features/csv/import';
import { useQueryClient } from '@tanstack/react-query';
import { FILLUPS_KEY } from '@/features/fillups/api';
import { db } from '@/db/client';
import { fillUps } from '@/db/schema';
import { eq } from 'drizzle-orm';

export default function DashboardScreen() {
  const router = useRouter();
  const qc = useQueryClient();
  const activeVehicleId = useSettingsStore((s) => s.activeVehicleId) ?? '';

  const { data: vehicle } = useVehicle(activeVehicleId);
  const { data: lastFill, isLoading: lastLoading } = useLastFillUpSummary(activeVehicleId);
  const { data: trend, isLoading: trendLoading } = useConsumptionTrend(activeVehicleId);
  const { data: cost, isLoading: costLoading } = useMonthlyCostSummary(activeVehicleId);
  const { data: distance, isLoading: distLoading } = useDistanceThisMonth(activeVehicleId);
  const { data: forecast, isLoading: forecastLoading } = useNextFillForecast(
    activeVehicleId,
    vehicle?.tankCapacity ?? 50,
  );

  if (!activeVehicleId) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <EmptyState
          mood="neutral"
          title="No vehicle selected"
          description="Add a vehicle to see your dashboard."
          ctaLabel="Add Vehicle"
          onCta={() => router.push('/vehicle/new')}
        />
      </SafeAreaView>
    );
  }

  const isLoading = lastLoading || trendLoading || costLoading || distLoading || forecastLoading;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Vehicle name header */}
        {vehicle && <Text style={styles.vehicleName}>{vehicle.name}</Text>}

        {/* Last fill-up card */}
        <Card style={styles.card}>
          <Text style={styles.cardLabel}>Last Fill-Up</Text>
          {lastLoading ? (
            <Skeleton width={160} height={20} />
          ) : lastFill ? (
            <Pressable onPress={() => router.push(`/fillup/${lastFill.id}`)}>
              <Text style={styles.cardValue}>{formatDisplayDate(lastFill.date)}</Text>
              <Text style={styles.cardSub}>
                {lastFill.odometer.toLocaleString()} km · {lastFill.volume.toFixed(1)} L ·{' '}
                {formatCurrency(lastFill.totalCost, vehicle?.currency ?? 'AUD')}
              </Text>
            </Pressable>
          ) : (
            <Text style={styles.cardEmpty}>No fill-ups yet</Text>
          )}
        </Card>

        {/* L/100km trend */}
        <Card style={styles.card}>
          <Text style={styles.cardLabel}>30-Day Efficiency</Text>
          {trendLoading ? (
            <Skeleton width={120} height={36} />
          ) : trend?.current !== null && trend?.current !== undefined ? (
            <View style={styles.trendRow}>
              <Text style={styles.bigNumber}>{trend.current.toFixed(1)}</Text>
              <Text style={styles.bigUnit}> L/100km</Text>
              <TrendArrow direction={trend.direction} deltaPercent={trend.deltaPercent} />
            </View>
          ) : (
            <Text style={styles.cardEmpty}>Need more data — keep logging!</Text>
          )}
        </Card>

        {/* Cost row */}
        <View style={styles.row}>
          <Card style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardLabel}>This Month</Text>
            {costLoading ? (
              <Skeleton width={80} height={28} />
            ) : (
              <>
                <Text style={styles.medNumber}>
                  {formatCurrency(cost?.thisMonth ?? 0, vehicle?.currency ?? 'AUD')}
                </Text>
                {cost && cost.lastMonth > 0 && (
                  <Text style={[styles.cardSub, cost.delta > 0 ? styles.worse : styles.better]}>
                    {cost.delta > 0 ? '+' : ''}
                    {formatCurrency(cost.delta, vehicle?.currency ?? 'AUD')} vs last month
                  </Text>
                )}
              </>
            )}
          </Card>

          <Card style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardLabel}>Distance</Text>
            {distLoading ? (
              <Skeleton width={80} height={28} />
            ) : (
              <Text style={styles.medNumber}>{(distance ?? 0).toLocaleString()} km</Text>
            )}
            <Text style={styles.cardSub}>this month</Text>
          </Card>
        </View>

        {/* Next fill forecast */}
        <Card style={styles.card}>
          <Text style={styles.cardLabel}>Next Fill-Up Forecast</Text>
          {forecastLoading ? (
            <Skeleton width={200} height={20} />
          ) : forecast ? (
            <>
              <Text style={styles.cardValue}>
                ~{Math.round(forecast.forecastOdometer).toLocaleString()} km
              </Text>
              <Text style={styles.cardSub}>
                Based on {forecast.avgL100km.toFixed(1)} L/100km average
              </Text>
            </>
          ) : (
            <Text style={styles.cardEmpty}>Log more fill-ups to enable forecasting</Text>
          )}
        </Card>

        {/* DEV HACK TO LOAD PETROL.CSV */}
        <Button
          label="DEV: Inject Petrol.csv"
          onPress={async () => {
            if (!activeVehicleId) {
              alert('Please select a vehicle first.');
              return;
            }
            try {
              const summary = await importForeignCsv(PETROL_CSV, {
                vehicleId: activeVehicleId,
                mapping: {
                  date: 'Date',
                  odometer: 'Odometer',
                  volume: '',
                  pricePerUnit: 'Price/L',
                  totalCost: 'Total Cost',
                },
                markAllFullTank: true,
                calculatePriceFromTotal: false,
                dateFormat: 'DD/MM/YYYY',
              });
              await qc.invalidateQueries({ queryKey: FILLUPS_KEY });
              alert(
                `Injected! ${summary.imported} imported, ${summary.skipped} skipped, ${summary.errors.length} errors.`,
              );
            } catch (e) {
              alert('Error injecting CSV');
            }
          }}
          style={{
            marginTop: tokens.spacing.md,
            backgroundColor: tokens.color.primary,
            borderColor: tokens.color.primary,
          }}
        />
        <Button
          label="DEV: Purge All Fill-ups"
          onPress={async () => {
            if (!activeVehicleId) return;
            try {
              await db.delete(fillUps).where(eq(fillUps.vehicleId, activeVehicleId));
              await qc.invalidateQueries({ queryKey: FILLUPS_KEY });
              alert('All fill-ups for this vehicle have been permanently deleted.');
            } catch (e) {
              alert('Failed to purge');
            }
          }}
          style={{
            marginTop: tokens.spacing.sm,
            backgroundColor: tokens.color.danger,
            borderColor: tokens.color.danger,
          }}
        />

        {/* FAB */}
        <Pressable
          style={styles.fab}
          onPress={() => router.push('/fillup/new')}
          accessibilityLabel="Add fill-up"
          accessibilityRole="button"
        >
          <Plus size={28} color={tokens.color.textInverse} weight="bold" />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function TrendArrow({
  direction,
  deltaPercent,
}: {
  direction: string;
  deltaPercent: number | null;
}) {
  if (direction === 'no-data' || direction === 'neutral') {
    return <Minus size={20} color={tokens.color.textMuted} style={{ marginLeft: 4 }} />;
  }
  const color = direction === 'better' ? tokens.color.accent : tokens.color.danger;
  const Icon = direction === 'better' ? ArrowDown : ArrowUp;
  return (
    <View style={{ alignItems: 'center', marginLeft: 6 }}>
      <Icon size={20} color={color} weight="bold" />
      {deltaPercent !== null && (
        <Text style={{ fontSize: 11, color, fontFamily: tokens.font.mono }}>
          {Math.abs(deltaPercent).toFixed(0)}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  scroll: {
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
    paddingBottom: tokens.spacing['3xl'],
  },
  vehicleName: {
    fontFamily: tokens.font.display,
    fontSize: 26,
    color: tokens.color.text,
    marginBottom: tokens.spacing.xs,
  },
  card: { marginBottom: 0 },
  halfCard: { flex: 1 },
  row: { flexDirection: 'row', gap: tokens.spacing.sm },
  cardLabel: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    fontWeight: '600',
    color: tokens.color.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: tokens.spacing.xs,
  },
  cardValue: {
    fontFamily: tokens.font.body,
    fontSize: 17,
    fontWeight: '700',
    color: tokens.color.text,
  },
  cardSub: {
    fontFamily: tokens.font.body,
    fontSize: 13,
    color: tokens.color.textMuted,
    marginTop: 2,
  },
  cardEmpty: {
    fontFamily: tokens.font.body,
    fontSize: 14,
    color: tokens.color.textMuted,
    fontStyle: 'italic',
  },
  trendRow: { flexDirection: 'row', alignItems: 'flex-end' },
  bigNumber: {
    fontFamily: tokens.font.mono,
    fontSize: 36,
    fontWeight: '700',
    color: tokens.color.text,
    fontVariant: ['tabular-nums'],
  },
  bigUnit: {
    fontFamily: tokens.font.body,
    fontSize: 16,
    color: tokens.color.textMuted,
    marginBottom: 6,
  },
  medNumber: {
    fontFamily: tokens.font.mono,
    fontSize: 22,
    fontWeight: '700',
    color: tokens.color.text,
    fontVariant: ['tabular-nums'],
  },
  worse: { color: tokens.color.danger },
  better: { color: tokens.color.accent },
  fab: {
    alignSelf: 'flex-end',
    marginTop: tokens.spacing.md,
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
