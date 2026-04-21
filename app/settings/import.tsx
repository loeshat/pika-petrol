/**
 * CSV Import Wizard — 3 steps:
 *   1. Pick file (Pika ZIP auto-detected; foreign CSV → step 2)
 *   2. Column mapping + options
 *   3. Result summary
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PikaHappy } from '@/components/pika/PikaHappy';
import { PikaNeutral } from '@/components/pika/PikaNeutral';
import { tokens } from '@/theme/tokens';
import {
  parseCsvPreview,
  autoDetectMapping,
  importPikaZip,
  importForeignCsv,
  type ColumnMapping,
  type ParsedPreview,
  type ImportSummary,
  type ForeignImportOptions,
} from '@/features/csv/import';
import { useVehicles } from '@/features/vehicles/api';

type Step = 'pick' | 'map' | 'done';

const DATE_FORMATS: ForeignImportOptions['dateFormat'][] = ['ISO', 'DD/MM/YYYY', 'MM/DD/YYYY'];

export default function ImportScreen() {
  const [step, setStep] = useState<Step>('pick');
  const [isWorking, setIsWorking] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  // Foreign CSV state
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState<ParsedPreview | null>(null);
  const [mapping, setMapping] = useState<Partial<ColumnMapping>>({});
  const [markAllFull, setMarkAllFull] = useState(true);
  const [calcPrice, setCalcPrice] = useState(true);
  const [dateFormat, setDateFormat] = useState<ForeignImportOptions['dateFormat']>('DD/MM/YYYY');
  const [targetVehicleId, setTargetVehicleId] = useState<string | null>(null);

  const { data: vehicleList } = useVehicles();

  async function handlePickFile() {
    setIsWorking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/zip',
          'text/csv',
          'text/comma-separated-values',
          'application/vnd.ms-excel',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.[0]) {
        setIsWorking(false);
        return;
      }

      const asset = result.assets[0];
      const uri = asset.uri;
      const name = asset.name ?? '';

      if (name.endsWith('.zip')) {
        // Pika ZIP — import directly
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const bytes = base64ToUint8Array(base64);
        const importSummary = await importPikaZip(bytes);
        setSummary(importSummary);
        setStep('done');
      } else {
        // Foreign CSV — go to mapping step
        const text = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const csvPreview = parseCsvPreview(text);
        const detected = autoDetectMapping(csvPreview.headers);
        setCsvText(text);
        setPreview(csvPreview);
        setMapping(detected);
        if (vehicleList?.[0]) setTargetVehicleId(vehicleList[0].id);
        setStep('map');
      }
    } catch (e) {
      Alert.alert('Import failed', e instanceof Error ? e.message : 'Could not read file');
    } finally {
      setIsWorking(false);
    }
  }

  async function handleImport() {
    const hasVolume = !!mapping.volume;
    const canDerive = !!mapping.pricePerUnit && !!mapping.totalCost;

    if (!targetVehicleId || !mapping.date || !mapping.odometer || (!hasVolume && !canDerive)) {
      Alert.alert(
        'Missing fields',
        'Please map Date, Odometer, and either Volume OR both Price/Unit and Total Cost.',
      );
      return;
    }

    setIsWorking(true);
    try {
      const importSummary = await importForeignCsv(csvText, {
        vehicleId: targetVehicleId,
        mapping: mapping as ColumnMapping,
        markAllFullTank: markAllFull,
        calculatePriceFromTotal: calcPrice,
        dateFormat,
      });
      setSummary(importSummary);
      setStep('done');
    } catch (e) {
      Alert.alert('Import failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setIsWorking(false);
    }
  }

  // -------------------------------------------------------------------------
  // Step: Pick file
  // -------------------------------------------------------------------------
  if (step === 'pick') {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.center}>
          <PikaNeutral width={100} height={100} color={tokens.color.primary} />
          <Text style={styles.title}>Import Data</Text>
          <Text style={styles.body}>
            Import a Pika Petrol ZIP backup, or bring in fill-ups from any CSV file (Google Sheets,
            Fuelio, etc.).
          </Text>
          <Button
            label="Choose File"
            onPress={handlePickFile}
            loading={isWorking}
            size="lg"
            style={styles.button}
          />
        </View>
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------------------------
  // Step: Column mapping
  // -------------------------------------------------------------------------
  if (step === 'map' && preview) {
    const headers = ['(skip)', ...preview.headers];

    const MappingRow = ({
      label,
      field,
      required,
    }: {
      label: string;
      field: keyof ColumnMapping;
      required?: boolean;
    }) => (
      <View style={styles.mappingRow}>
        <Text style={styles.mappingLabel}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
        <View style={styles.chipRow}>
          {headers.map((h) => (
            <Chip
              key={h}
              label={h}
              selected={(mapping[field] ?? '') === h || (h === '(skip)' && !mapping[field])}
              onPress={() => setMapping((m) => ({ ...m, [field]: h === '(skip)' ? undefined : h }))}
              style={styles.chip}
            />
          ))}
        </View>
      </View>
    );

    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Map Columns</Text>
          <Text style={styles.body}>
            Preview ({preview.rows.length > 0 ? `first ${preview.rows.length}` : 'no'} rows shown):
          </Text>

          {/* Target vehicle */}
          <Text style={styles.sectionLabel}>Target Vehicle *</Text>
          <View style={styles.chipRow}>
            {(vehicleList ?? []).map((v) => (
              <Chip
                key={v.id}
                label={v.name}
                selected={targetVehicleId === v.id}
                onPress={() => setTargetVehicleId(v.id)}
                style={styles.chip}
              />
            ))}
          </View>

          <MappingRow label="Date" field="date" required />
          <MappingRow label="Odometer" field="odometer" required />
          <MappingRow label="Volume" field="volume" required />
          <MappingRow label="Price per unit" field="pricePerUnit" />
          <MappingRow label="Total cost" field="totalCost" />
          <MappingRow label="Fuel grade" field="fuelGrade" />
          <MappingRow label="Notes" field="notes" />

          {/* Date format */}
          <Text style={styles.sectionLabel}>Date Format</Text>
          <View style={styles.chipRow}>
            {DATE_FORMATS.map((f) => (
              <Chip
                key={f}
                label={f}
                selected={dateFormat === f}
                onPress={() => setDateFormat(f)}
                style={styles.chip}
              />
            ))}
          </View>

          {/* Toggles */}
          <View style={styles.toggle}>
            <View style={styles.toggleLabel}>
              <Text style={styles.toggleTitle}>Mark all as full tank</Text>
              <Text style={styles.toggleSub}>Recommended for Google Sheets imports</Text>
            </View>
            <Switch
              value={markAllFull}
              onValueChange={setMarkAllFull}
              trackColor={{ false: tokens.color.border, true: tokens.color.primary }}
              thumbColor={tokens.color.surface}
            />
          </View>

          <View style={styles.toggle}>
            <View style={styles.toggleLabel}>
              <Text style={styles.toggleTitle}>Calculate price from total ÷ volume</Text>
              <Text style={styles.toggleSub}>Use when only total cost is available</Text>
            </View>
            <Switch
              value={calcPrice}
              onValueChange={setCalcPrice}
              trackColor={{ false: tokens.color.border, true: tokens.color.primary }}
              thumbColor={tokens.color.surface}
            />
          </View>

          <Button
            label="Import"
            onPress={handleImport}
            loading={isWorking}
            size="lg"
            style={styles.button}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------------------------
  // Step: Done
  // -------------------------------------------------------------------------
  if (step === 'done' && summary) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.center}>
          <PikaHappy width={100} height={100} color={tokens.color.primary} />
          <Text style={styles.title}>Import complete!</Text>
          <Text style={styles.summaryLine}>
            <Text style={styles.summaryNum}>{summary.imported}</Text> records imported
          </Text>
          {summary.skipped > 0 && (
            <Text style={styles.summaryLine}>
              <Text style={styles.summaryNum}>{summary.skipped}</Text> duplicates skipped
            </Text>
          )}
          {summary.errors.length > 0 && (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>{summary.errors.length} rows had errors:</Text>
              {summary.errors.slice(0, 10).map((e) => (
                <Text key={e.row} style={styles.errorRow}>
                  Row {e.row}: {e.reason}
                </Text>
              ))}
              {summary.errors.length > 10 && (
                <Text style={styles.errorRow}>...and {summary.errors.length - 10} more</Text>
              )}
            </View>
          )}
          <Button
            label="Import Another File"
            variant="secondary"
            onPress={() => {
              setStep('pick');
              setSummary(null);
            }}
            style={styles.button}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <EmptyState mood="sad" title="Something went wrong" description="Please try again." />
    </SafeAreaView>
  );
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.xl,
    gap: tokens.spacing.lg,
  },
  scroll: { padding: tokens.spacing.lg, gap: tokens.spacing.md },
  title: {
    fontFamily: tokens.font.display,
    fontSize: 26,
    color: tokens.color.text,
    textAlign: 'center',
  },
  body: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    color: tokens.color.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: { alignSelf: 'stretch', marginTop: tokens.spacing.sm },
  sectionLabel: {
    fontFamily: tokens.font.body,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.color.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: tokens.spacing.md,
  },
  mappingRow: { gap: tokens.spacing.xs },
  mappingLabel: {
    fontFamily: tokens.font.body,
    fontSize: 14,
    fontWeight: '600',
    color: tokens.color.text,
  },
  required: { color: tokens.color.danger },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  chip: {},
  toggle: {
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
  toggleTitle: {
    fontFamily: tokens.font.body,
    fontSize: 14,
    fontWeight: '600',
    color: tokens.color.text,
  },
  toggleSub: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    color: tokens.color.textMuted,
    marginTop: 2,
  },
  summaryLine: {
    fontFamily: tokens.font.body,
    fontSize: 16,
    color: tokens.color.text,
  },
  summaryNum: {
    fontFamily: tokens.font.mono,
    fontWeight: '700',
    color: tokens.color.primary,
  },
  errorBox: {
    backgroundColor: '#FFF5F5',
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    alignSelf: 'stretch',
    gap: tokens.spacing.xs,
  },
  errorTitle: {
    fontFamily: tokens.font.body,
    fontSize: 13,
    fontWeight: '700',
    color: tokens.color.danger,
  },
  errorRow: {
    fontFamily: tokens.font.mono,
    fontSize: 12,
    color: tokens.color.text,
  },
});
