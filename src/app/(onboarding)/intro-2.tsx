import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { PaginationDots } from '@/components/ui/PaginationDots';
import { useStrings } from '@/content/useStrings';
import { usePreferencesStore } from '@/store/preferences';
import { useTheme, type Theme } from '@/theme/useTheme';

export default function IntroStepTwoScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const completeOnboarding = usePreferencesStore((s) => s.completeOnboarding);

  const handleFinish = useCallback(() => {
    completeOnboarding();
    router.replace('/(tabs)');
  }, [completeOnboarding, router]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Text style={styles.counter}>{strings.onboarding.page2Counter}</Text>
        <Button label={strings.common.skip} variant="link" onPress={handleFinish} />
      </View>

      <View style={styles.centerContent}>
        <Text accessibilityRole="header" style={styles.title}>
          {strings.onboarding.page2Title}
        </Text>
      </View>

      <View style={styles.bottomSection}>
        <PaginationDots count={2} activeIndex={1} />
        <Button label={strings.common.getStarted} onPress={handleFinish} />
        <Text style={styles.footerText}>{strings.onboarding.page2Footer}</Text>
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
    centerContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
    },
    title: {
      ...theme.typography.appTitle,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    bottomSection: {
      gap: theme.spacing.lg,
    },
    footerText: {
      ...theme.typography.meta,
      color: theme.colors.textMuted,
      textAlign: 'center',
    },
  });
  return styles;
}
