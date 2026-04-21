import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConsumptionChart } from '@/components/charts/ConsumptionChart';
import { CostPerMonthChart } from '@/components/charts/CostPerMonthChart';
import { PricePerUnitChart } from '@/components/charts/PricePerUnitChart';
import { DistancePerMonthChart } from '@/components/charts/DistancePerMonthChart';
import { tokens } from '@/theme/tokens';
import {
  useConsumptionChartData,
  useCostPerMonthChartData,
  usePricePerUnitChartData,
  useDistancePerMonthChartData,
} from '@/features/analytics/hooks';
import { useSettingsStore } from '@/stores/settingsStore';

type Range = '3M' | '6M' | '1Y' | 'All';
const RANGES: Range[] = ['3M', '6M', '1Y', 'All'];

const RANGE_MS: Record<Range, number | null> = {
  '3M': 90 * 86400000,
  '6M': 180 * 86400000,
  '1Y': 365 * 86400000,
  All: null,
};

export default function ChartsScreen() {
  const [range, setRange] = useState<Range>('6M');
  const activeVehicleId = useSettingsStore((s) => s.activeVehicleId) ?? '';

  const { data: consumptionData, isLoading: c1 } = useConsumptionChartData(activeVehicleId);
  const { data: costData, isLoading: c2 } = useCostPerMonthChartData(activeVehicleId);
  const { data: priceData, isLoading: c3 } = usePricePerUnitChartData(activeVehicleId);
  const { data: distData, isLoading: c4 } = useDistancePerMonthChartData(activeVehicleId);

  const cutoff = useMemo(() => {
    const ms = RANGE_MS[range];
    return ms !== null ? Date.now() - ms : null;
  }, [range]);

  // Filter point-based data by cutoff
  const filteredConsumption = useMemo(
    () => (cutoff ? consumptionData.filter((p) => p.x >= cutoff) : consumptionData),
    [consumptionData, cutoff],
  );
  const filteredPrice = useMemo(
    () => (cutoff ? priceData.filter((p) => p.x >= cutoff) : priceData),
    [priceData, cutoff],
  );

  // For bar charts keyed by month, slice the tail
  const MONTH_LIMITS: Record<Range, number | null> = { '3M': 3, '6M': 6, '1Y': 12, All: null };
  const limit = MONTH_LIMITS[range];
  const filteredCost = limit ? costData.slice(-limit) : costData;
  const filteredDist = limit ? distData.slice(-limit) : distData;

  const hasData =
    filteredConsumption.length > 0 ||
    filteredCost.length > 0 ||
    filteredPrice.length > 0 ||
    filteredDist.length > 0;

  if (!activeVehicleId) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <EmptyState
          mood="neutral"
          title="No vehicle selected"
          description="Add a vehicle to see your charts."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Range selector */}
        <View style={styles.rangeRow}>
          {RANGES.map((r) => (
            <Chip
              key={r}
              label={r}
              selected={range === r}
              onPress={() => setRange(r)}
              style={styles.rangeChip}
            />
          ))}
        </View>

        {!hasData ? (
          <EmptyState
            mood="neutral"
            title="Not enough data yet"
            description="Log a few fill-ups and Pika will start drawing your charts."
          />
        ) : (
          <>
            {filteredConsumption.length >= 2 && (
              <Card style={styles.chartCard}>
                <Text style={styles.chartTitle}>Fuel Efficiency</Text>
                <ConsumptionChart data={filteredConsumption} />
              </Card>
            )}

            {filteredCost.length > 0 && (
              <Card style={styles.chartCard}>
                <Text style={styles.chartTitle}>Cost Per Month</Text>
                <CostPerMonthChart data={filteredCost} />
              </Card>
            )}

            {filteredPrice.length >= 2 && (
              <Card style={styles.chartCard}>
                <Text style={styles.chartTitle}>Price Per Litre</Text>
                <PricePerUnitChart data={filteredPrice} />
              </Card>
            )}

            {filteredDist.length > 0 && (
              <Card style={styles.chartCard}>
                <Text style={styles.chartTitle}>Distance Per Month</Text>
                <DistancePerMonthChart data={filteredDist} />
              </Card>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  scroll: { padding: tokens.spacing.lg, gap: tokens.spacing.md },
  rangeRow: { flexDirection: 'row', gap: tokens.spacing.xs, marginBottom: tokens.spacing.sm },
  rangeChip: {},
  chartCard: { gap: tokens.spacing.sm },
  chartTitle: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    fontWeight: '700',
    color: tokens.color.text,
  },
});
