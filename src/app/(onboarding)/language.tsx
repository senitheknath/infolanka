import React, { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useStrings } from '@/content/useStrings';
import type { LanguageCode } from '@/domain/types';
import { usePreferencesStore } from '@/store/preferences';
import { useTheme, type Theme } from '@/theme/useTheme';

interface LanguageOptionItem {
  code: LanguageCode;
  label: string;
  scriptStyle: 'en' | 'si' | 'ta';
}

export default function LanguageSelectScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const selectedLanguage = usePreferencesStore((s) => s.selectedLanguage);
  const setSelectedLanguage = usePreferencesStore((s) => s.setSelectedLanguage);

  const options: LanguageOptionItem[] = useMemo(
    () => [
      { code: 'en', label: strings.languageSelect.options.en, scriptStyle: 'en' },
      { code: 'si', label: strings.languageSelect.options.si, scriptStyle: 'si' },
      { code: 'ta', label: strings.languageSelect.options.ta, scriptStyle: 'ta' },
    ],
    [strings],
  );

  const handleContinue = useCallback(() => {
    router.push('/(onboarding)/intro-1');
  }, [router]);

  return (
    <LinearGradient
      colors={[theme.colors.bgHeaderTop, theme.colors.bgHeaderBottom]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.rootGradient}
    >
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={styles.heroSafe}>
        <View style={styles.heroContainer}>
          {/* TODO(design): White rounded-square logo placeholder (no brand graphic provided) */}
          <View style={styles.logoPlaceholder} />
          <Text accessibilityRole="header" style={styles.appTitle}>
            {strings.app.name}
          </Text>
          <Text style={styles.sinhalaTitle}>{strings.app.nameSinhala}</Text>
          <Text style={styles.tamilTitle}>{strings.app.nameTamil}</Text>
        </View>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={styles.sheet}>
        <ScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
        >
          {/* TODO(design): Sinhala label between the two dots is blank in Page 1 screenshot */}
          <View style={styles.labelBlock}>
            <Text style={styles.labelText}>{strings.languageSelect.labelLine1}</Text>
            <Text style={styles.labelTamil}>{strings.languageSelect.labelLine2}</Text>
          </View>

          <View style={styles.optionsList} accessibilityRole="radiogroup">
            {options.map((option) => {
              const isSelected = selectedLanguage === option.code;
              return (
                <Pressable
                  key={option.code}
                  onPress={() => setSelectedLanguage(option.code)}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.optionRow,
                    isSelected ? styles.selectedOptionRow : styles.unselectedOptionRow,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      option.scriptStyle === 'si'
                        ? styles.sinhalaOption
                        : option.scriptStyle === 'ta'
                          ? styles.tamilOption
                          : styles.englishOption,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {isSelected ? (
                    <Icon name="Check" size={20} color={theme.colors.actionPrimary} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.ctaSection}>
            <Button label={strings.common.continue} onPress={handleContinue} />
            <Text style={styles.footerText}>{strings.languageSelect.footer}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    rootGradient: {
      flex: 1,
    },
    heroSafe: {
      width: '100%',
    },
    heroContainer: {
      alignItems: 'center',
      paddingHorizontal: theme.spacing['2xl'],
      paddingTop: theme.spacing['2xl'],
      paddingBottom: theme.spacing['3xl'],
      gap: theme.spacing.sm,
    },
    logoPlaceholder: {
      width: 84,
      height: 84,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.bgSurface,
      marginBottom: theme.spacing.md,
    },
    appTitle: {
      ...theme.typography.appTitle,
      color: theme.colors.textOnHeader,
      textAlign: 'center',
    },
    sinhalaTitle: {
      ...theme.typography.sinhalaHeading,
      color: theme.colors.textOnHeader,
      textAlign: 'center',
    },
    tamilTitle: {
      ...theme.typography.tamilHeading,
      color: theme.colors.textOnHeader,
      textAlign: 'center',
    },
    sheet: {
      flex: 1,
      backgroundColor: theme.colors.bgSurface,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
    },
    sheetContent: {
      paddingHorizontal: theme.spacing['2xl'],
      paddingTop: theme.spacing['2xl'],
      paddingBottom: theme.spacing['2xl'],
      gap: theme.spacing.md,
    },
    labelBlock: {
      marginBottom: theme.spacing.xs,
    },
    labelText: {
      ...theme.typography.agency,
      color: theme.colors.textSecondary,
    },
    labelTamil: {
      ...theme.typography.tamilBody,
      fontSize: theme.typography.agency.fontSize,
      color: theme.colors.textSecondary,
    },
    optionsList: {
      gap: theme.spacing.md,
    },
    optionRow: {
      minHeight: theme.spacing.tapMin + theme.spacing.sm,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    selectedOptionRow: {
      backgroundColor: theme.colors.actionPrimarySoft,
      borderWidth: 1.5,
      borderColor: theme.colors.actionPrimary,
    },
    unselectedOptionRow: {
      backgroundColor: theme.colors.bgCanvas,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    optionLabel: {
      color: theme.colors.textPrimary,
      flex: 1,
    },
    englishOption: {
      ...theme.typography.bodyMedium,
      fontFamily: theme.fontFamilies.headingSemiBold,
    },
    sinhalaOption: {
      ...theme.typography.sinhalaBody,
    },
    tamilOption: {
      ...theme.typography.tamilBody,
    },
    ctaSection: {
      marginTop: theme.spacing.sm,
      gap: theme.spacing.md,
    },
    footerText: {
      ...theme.typography.meta,
      color: theme.colors.textMuted,
      textAlign: 'center',
    },
    pressed: {
      opacity: 0.85,
    },
  });
  return styles;
}
