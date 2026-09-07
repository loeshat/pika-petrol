import { Redirect } from 'expo-router';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function Index() {
  // The root layout also redirects un-onboarded users, but this route's own
  // redirect resolves first, so it has to make the same call.
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompletedOnboarding);
  return <Redirect href={hasCompletedOnboarding ? '/(tabs)/dashboard' : '/onboarding'} />;
}
