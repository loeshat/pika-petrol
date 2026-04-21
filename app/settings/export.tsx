import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PikaHappy } from '@/components/pika/PikaHappy';
import { PikaNeutral } from '@/components/pika/PikaNeutral';
import { Button } from '@/components/ui/Button';
import { tokens } from '@/theme/tokens';
import { exportData, shareExport } from '@/features/csv/export';

type State = 'idle' | 'generating' | 'done' | 'error';

export default function ExportScreen() {
  const [state, setState] = useState<State>('idle');
  const [exportUri, setExportUri] = useState<string | null>(null);

  async function handleExport() {
    setState('generating');
    try {
      const { uri } = await exportData();
      setExportUri(uri);
      setState('done');
      await shareExport(uri);
    } catch (e) {
      setState('error');
      Alert.alert('Export failed', e instanceof Error ? e.message : 'Unknown error');
    }
  }

  async function handleShare() {
    if (!exportUri) return;
    try {
      await shareExport(exportUri);
    } catch (e) {
      Alert.alert('Share failed', e instanceof Error ? e.message : 'Unknown error');
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.mascot}>
          {state === 'done' ? (
            <PikaHappy width={120} height={120} color={tokens.color.primary} />
          ) : (
            <PikaNeutral width={120} height={120} color={tokens.color.primary} />
          )}
        </View>

        <Text style={styles.title}>{state === 'done' ? 'Data exported!' : 'Export your data'}</Text>

        <Text style={styles.body}>
          {state === 'done'
            ? 'Your Pika Petrol data has been saved as a ZIP file. Save it somewhere safe — it can be re-imported to restore your records.'
            : 'Export all your vehicles, fill-ups, and stations as a ZIP file. Nothing is uploaded — the file stays on your device and you choose where to share it.'}
        </Text>

        {state !== 'done' ? (
          <Button
            label={state === 'generating' ? 'Generating...' : 'Export All Data'}
            onPress={handleExport}
            loading={state === 'generating'}
            size="lg"
            style={styles.button}
          />
        ) : (
          <Button
            label="Share Again"
            onPress={handleShare}
            variant="secondary"
            size="lg"
            style={styles.button}
          />
        )}

        {state === 'idle' && (
          <Text style={styles.privacy}>
            Your data never leaves your device unless you choose to share it.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.xl,
    gap: tokens.spacing.lg,
  },
  mascot: { marginBottom: tokens.spacing.sm },
  title: {
    fontFamily: tokens.font.display,
    fontSize: 28,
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
  button: { alignSelf: 'stretch' },
  privacy: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    color: tokens.color.textMuted,
    textAlign: 'center',
  },
});
