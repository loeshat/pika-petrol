import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PikaHappy } from '@/components/pika/PikaHappy';
import { Button } from '@/components/ui/Button';
import { tokens } from '@/theme/tokens';

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.mascotContainer}>
          <PikaHappy width={160} height={160} color={tokens.color.primary} />
        </View>

        <Text style={styles.title}>Hi, I'm Pika!</Text>
        <Text style={styles.subtitle}>
          I'll help you track your fuel costs and efficiency — no account needed, no data leaves
          your phone.
        </Text>

        <View style={styles.features}>
          {[
            '⛽  Log a fill-up in under 10 seconds',
            '📊  See your L/100km trends over time',
            '💰  Track your monthly fuel spend',
            '🔒  All data stays on your device',
          ].map((f) => (
            <Text key={f} style={styles.feature}>
              {f}
            </Text>
          ))}
        </View>

        <View style={styles.cta}>
          <Button
            label="Get Started"
            onPress={() => router.push('/onboarding/add-vehicle')}
            size="lg"
          />
        </View>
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
    paddingHorizontal: tokens.spacing.xl,
    gap: tokens.spacing.lg,
  },
  mascotContainer: { marginBottom: tokens.spacing.sm },
  title: {
    fontFamily: tokens.font.display,
    fontSize: 36,
    color: tokens.color.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: tokens.font.body,
    fontSize: 16,
    color: tokens.color.textMuted,
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    gap: tokens.spacing.sm,
    alignSelf: 'stretch',
    backgroundColor: tokens.color.surface,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
  },
  feature: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    color: tokens.color.text,
    lineHeight: 22,
  },
  cta: { alignSelf: 'stretch', marginTop: tokens.spacing.sm },
});
