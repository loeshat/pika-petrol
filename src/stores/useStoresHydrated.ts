import { useEffect, useState } from 'react';
import { useSettingsStore } from './settingsStore';
import { useOnboardingStore } from './onboardingStore';

const stores = [useSettingsStore, useOnboardingStore];
const allHydrated = () => stores.every((s) => s.persist.hasHydrated());

/**
 * Zustand's persist middleware rehydrates from AsyncStorage asynchronously, so
 * the first render sees the initial state (no active vehicle, onboarding not
 * complete). On native that is invisible — you always arrive from a screen that
 * has long since hydrated. On the web every route is a cold entry point, so a
 * deep link to /fillup/new would build its form with an empty vehicleId and
 * then fail validation on a field the user cannot see. Gate the app on
 * hydration instead of letting each screen race it.
 */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);

  useEffect(() => {
    if (hydrated) return;
    const check = () => setHydrated(allHydrated());
    const unsubscribe = stores.map((s) => s.persist.onFinishHydration(check));
    check(); // a store may have finished between render and effect
    return () => unsubscribe.forEach((u) => u());
  }, [hydrated]);

  return hydrated;
}
