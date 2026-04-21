import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Plus } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FillUpListItem } from '@/features/fillups/components/FillUpListItem';
import { ListSectionHeader } from '@/components/ui/ListSectionHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/theme/tokens';
import { formatMonthYear } from '@/lib/date';
import { useFillUps } from '@/features/fillups/api';
import { useSettingsStore } from '@/stores/settingsStore';
import type { FillUp } from '@/db/schema';

type ListItem =
  | { type: 'header'; key: string; title: string }
  | { type: 'item'; key: string; fillUp: FillUp };

function buildListData(fillUps: FillUp[]): ListItem[] {
  const items: ListItem[] = [];
  let lastMonth = '';

  for (const fu of fillUps) {
    const month = formatMonthYear(fu.date);
    if (month !== lastMonth) {
      items.push({ type: 'header', key: `header-${month}`, title: month });
      lastMonth = month;
    }
    items.push({ type: 'item', key: fu.id, fillUp: fu });
  }
  return items;
}

export default function HistoryScreen() {
  const router = useRouter();
  const activeVehicleId = useSettingsStore((s) => s.activeVehicleId) ?? '';
  const { data: fillUpList, isLoading, isError } = useFillUps(activeVehicleId);

  const listData = useMemo(() => buildListData(fillUpList ?? []), [fillUpList]);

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
          title="Couldn't load history"
          description="Try restarting the app."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlashList
        data={listData}
        keyExtractor={(item) => item.key}
        estimatedItemSize={72}
        contentContainerStyle={styles.list}
        getItemType={(item) => item.type}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return <ListSectionHeader title={item.title} />;
          }
          return (
            <FillUpListItem fillUp={item.fillUp} onEdit={(id) => router.push(`/fillup/${id}`)} />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            mood="neutral"
            title="No fill-ups yet"
            description="Tap the + button to log your first fill-up. Pika will track your efficiency from there."
            ctaLabel="Log Fill-Up"
            onCta={() => router.push('/fillup/new')}
          />
        }
      />
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/fillup/new')}
        accessibilityLabel="Add fill-up"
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
  list: { padding: tokens.spacing.md },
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
