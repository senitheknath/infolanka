import React from 'react';
import { Redirect } from 'expo-router';
import { usePreferencesStore } from '@/store/preferences';

export default function IndexRedirect() {
  const hasCompletedOnboarding = usePreferencesStore((s) => s.hasCompletedOnboarding);
  const hasHydrated = usePreferencesStore((s) => s.hasHydrated);

  if (!hasHydrated) {
    return <Redirect href="/(onboarding)/language" />;
  }

  if (hasCompletedOnboarding) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(onboarding)/language" />;
}
