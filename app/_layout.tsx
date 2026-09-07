import '../global.css';
import '@/lib/polyfills';
import { useEffect, useState } from 'react';
import { Stack, Redirect } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { tokens } from '@/theme/tokens';
import { useOnboardingStore } from '@/stores/onboardingStore';
import { useStoresHydrated } from '@/stores/useStoresHydrated';
import { useDbMigrations } from '@/db/client';
import { Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam';
import { ComicNeue_400Regular, ComicNeue_700Bold } from '@expo-google-fonts/comic-neue';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function AppShell() {
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompletedOnboarding);
  const storesHydrated = useStoresHydrated();
  const { success: migrationsSuccess, error: migrationsError } = useDbMigrations();

  // Block everything until migrations finish and persisted state is rehydrated —
  // tables must exist and the active vehicle must be known before any route renders
  if (!storesHydrated || (!migrationsSuccess && !migrationsError)) {
    return null; // splash stays visible
  }

  if (migrationsError) {
    // Migrations failed — don't render routes that touch the DB
    // TODO: replace with a sad-Pika error screen
    return null;
  }

  return (
    <>
      {!hasCompletedOnboarding && <Redirect href="/onboarding" />}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: tokens.color.bg },
          headerTintColor: tokens.color.text,
          headerTitleStyle: { fontFamily: tokens.font.display, fontSize: 20 },
          contentStyle: { backgroundColor: tokens.color.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="fillup/new" options={{ title: 'Add Fill-Up', presentation: 'modal' }} />
        <Stack.Screen name="fillup/[id]" options={{ title: 'Edit Fill-Up' }} />
        <Stack.Screen
          name="vehicle/new"
          options={{ title: 'Add Vehicle', presentation: 'modal' }}
        />
        <Stack.Screen name="vehicle/[id]" options={{ title: 'Edit Vehicle' }} />
        <Stack.Screen name="settings/index" options={{ title: 'Settings' }} />
        <Stack.Screen name="settings/import" options={{ title: 'Import CSV' }} />
        <Stack.Screen name="settings/export" options={{ title: 'Export Data' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      Kalam_400Regular: Kalam_400Regular,
      Kalam_700Bold: Kalam_700Bold,
      ComicNeue_400Regular: ComicNeue_400Regular,
      ComicNeue_700Bold: ComicNeue_700Bold,
      JetBrainsMono_400Regular: JetBrainsMono_400Regular,
    })
      .then(() => setFontsLoaded(true))
      .catch(() => setFontsLoaded(true)); // fail open — app works with system fonts
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" backgroundColor={tokens.color.bg} />
          <AppShell />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
