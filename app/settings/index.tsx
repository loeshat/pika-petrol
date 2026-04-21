import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UploadSimple, DownloadSimple, Trash, CaretRight, Info } from 'phosphor-react-native';
import { Card } from '@/components/ui/Card';
import { tokens } from '@/theme/tokens';
import { useOnboardingStore } from '@/stores/onboardingStore';
import { db } from '@/db/client';
import { fillUps, stations, vehicles } from '@/db/schema';

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
}

function SettingRow({ icon, label, subtitle, onPress, danger = false }: SettingRowProps) {
  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>{icon}</View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, danger && styles.dangerText]}>{label}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      <CaretRight size={16} color={tokens.color.textMuted} />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const resetOnboarding = useOnboardingStore((s) => s.resetOnboarding);

  function handleClearData() {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all vehicles, fill-ups, and stations. This cannot be undone.\n\nExport your data first if you want a backup.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await db.transaction(async (tx) => {
              await tx.delete(fillUps);
              await tx.delete(stations);
              await tx.delete(vehicles);
            });
            resetOnboarding();
            router.replace('/onboarding');
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionHeader}>Data</Text>
        <Card style={styles.group}>
          <SettingRow
            icon={<DownloadSimple size={20} color={tokens.color.primary} />}
            label="Export Data"
            subtitle="Download all records as a ZIP file"
            onPress={() => router.push('/settings/export')}
          />
          <View style={styles.divider} />
          <SettingRow
            icon={<UploadSimple size={20} color={tokens.color.primary} />}
            label="Import CSV"
            subtitle="Import from Pika Petrol or any CSV file"
            onPress={() => router.push('/settings/import')}
          />
        </Card>

        <Text style={styles.sectionHeader}>About</Text>
        <Card style={styles.group}>
          <SettingRow
            icon={<Info size={20} color={tokens.color.textMuted} />}
            label="About Pika Petrol"
            subtitle="Version 1.0.0 · Private by default"
            onPress={() => {}}
          />
        </Card>

        <Text style={styles.sectionHeader}>Danger Zone</Text>
        <Card style={styles.group}>
          <SettingRow
            icon={<Trash size={20} color={tokens.color.danger} />}
            label="Clear All Data"
            subtitle="Permanently delete everything"
            onPress={handleClearData}
            danger
          />
        </Card>

        <Text style={styles.footer}>
          Pika Petrol stores all your data on this device.{'\n'}
          No account needed. Nothing leaves your phone.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  scroll: { padding: tokens.spacing.lg, gap: tokens.spacing.xs },
  sectionHeader: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    fontWeight: '600',
    color: tokens.color.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: tokens.spacing.md,
    marginBottom: tokens.spacing.xs,
    marginLeft: tokens.spacing.xs,
  },
  group: { padding: 0, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: tokens.spacing.md,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: tokens.spacing.md,
  },
  rowIconDanger: { backgroundColor: '#F9E5E5' },
  rowContent: { flex: 1 },
  rowLabel: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    color: tokens.color.text,
    fontWeight: '500',
  },
  dangerText: { color: tokens.color.danger },
  rowSubtitle: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    color: tokens.color.textMuted,
    marginTop: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: tokens.color.border,
    marginLeft: tokens.spacing.md + 36 + tokens.spacing.md,
  },
  footer: {
    fontFamily: tokens.font.body,
    fontSize: 13,
    color: tokens.color.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: tokens.spacing.xl,
    paddingHorizontal: tokens.spacing.lg,
  },
});
