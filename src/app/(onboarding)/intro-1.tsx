import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { PaginationDots } from '@/components/ui/PaginationDots';
import { StepList } from '@/components/ui/StepList';
import { useStrings } from '@/content/useStrings';
import { usePreferencesStore } from '@/store/preferences';
import { useTheme, type Theme } from '@/theme/useTheme';

export default function IntroStepOneScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const completeOnboarding = usePreferencesStore((s) => s.completeOnboarding);

  const handleSkip = useCallback(() => {
    completeOnboarding();
    router.replace('/(tabs)');
  }, [completeOnboarding, router]);

  const handleNext = useCallback(() => {
    router.push('/(onboarding)/intro-2');
  }, [router]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Text style={styles.counter}>{strings.onboarding.page1Counter}</Text>
        <Button label={strings.common.skip} variant="link" onPress={handleSkip} />
      </View>

      <View style={styles.mainContent}>
        <View style={styles.headerBlock}>
          <Text accessibilityRole="header" style={styles.title}>
            {strings.onboarding.page1Title}
          </Text>
          <Text style={styles.subtitle}>{strings.onboarding.page1Subtitle}</Text>
        </View>

        <StepList steps={strings.onboarding.page1Steps} />
      </View>

      <View style={styles.bottomSection}>
        <PaginationDots count={2} activeIndex={0} />
        <Button label={strings.common.next} onPress={handleNext} />
      </View>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.bgCanvas,
      paddingHorizontal: theme.spacing['2xl'],
      paddingBottom: theme.spacing['2xl'],
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: theme.spacing.sm,
    },
    counter: {
      ...theme.typography.footer,
      color: theme.colors.textMuted,
    },
    mainContent: {
      flex: 1,
      justifyContent: 'center',
      gap: theme.spacing['2xl'],
    },
    headerBlock: {
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    title: {
      ...theme.typography.appTitle,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    subtitle: {
      ...theme.typography.agency,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    bottomSection: {
      gap: theme.spacing['2xl'],
    },
  });
  return styles;
}
