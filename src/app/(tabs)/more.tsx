import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { EmergencyRow } from '@/components/features/EmergencyRow';
import { Card } from '@/components/ui/Card';
import { GradientHeader } from '@/components/ui/GradientHeader';
import { ListRow } from '@/components/ui/ListRow';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';
import { useStrings } from '@/content/useStrings';
import type { LanguageCode } from '@/domain/types';
import { useEmergencyNumbers } from '@/hooks/useEmergencyNumbers';
import { usePreferencesStore } from '@/store/preferences';
import { useTheme, type Theme } from '@/theme/useTheme';
import { handleUnimplementedAction } from '@/utils/noopAction';

export default function MoreScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const selectedLanguage = usePreferencesStore((s) => s.selectedLanguage);
  const setSelectedLanguage = usePreferencesStore((s) => s.setSelectedLanguage);
  const { data: emergencyNumbers = [] } = useEmergencyNumbers();

  const segmentOptions: SegmentOption<LanguageCode>[] = useMemo(
    () => [
      { value: 'en', label: strings.more.segments.en },
      { value: 'si', label: strings.more.segments.si },
      { value: 'ta', label: strings.more.segments.ta },
    ],
    [strings],
  );

  const handleOffices = useCallback(() => handleUnimplementedAction('offices'), []);
  const handleGazettes = useCallback(() => handleUnimplementedAction('gazettesLibrary'), []);
  const handleFaq = useCallback(() => handleUnimplementedAction('faq'), []);
  const handleEmergency = useCallback(() => handleUnimplementedAction('emergency'), []);
  const handleFeedback = useCallback(() => handleUnimplementedAction('feedback'), []);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <GradientHeader title={strings.more.headerTitle} subtitle={strings.more.headerSubtitle} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.languageCard}>
          <SegmentedControl
            options={segmentOptions}
            selectedValue={selectedLanguage}
            onSelect={setSelectedLanguage}
          />
          <Text style={styles.languageCaption}>{strings.more.languageCaption}</Text>
        </Card>

        <View style={styles.section}>
          <SectionHeader title={strings.more.libraryTitle} />
          <Card noPadding>
            <ListRow
              iconName="MapPin"
              title={strings.more.officesTitle}
              subtitle={strings.more.officesSubtitle}
              onPress={handleOffices}
              showDivider
            />
            <ListRow
              iconName="Scale"
              title={strings.more.gazettesTitle}
              subtitle={strings.more.gazettesSubtitle}
              onPress={handleGazettes}
              showDivider
            />
            <ListRow iconName="Database" title={strings.more.faqTitle} onPress={handleFaq} />
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeader title={strings.more.emergencyTitle} />
          <EmergencyRow items={emergencyNumbers} onPressItem={handleEmergency} />
        </View>

        <Card noPadding>
          <ListRow
            iconName="Globe"
            title={strings.more.feedbackTitle}
            subtitle={strings.more.feedbackSubtitle}
            onPress={handleFeedback}
          />
        </Card>

        <Text style={styles.footerVersion}>{strings.app.versionFooter}</Text>
      </ScrollView>
    </View>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.bgCanvas,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing['2xl'],
      gap: theme.spacing.lg,
    },
    languageCard: {
      gap: theme.spacing.sm,
    },
    languageCaption: {
      ...theme.typography.footer,
      color: theme.colors.textSecondary,
    },
    section: {
      gap: theme.spacing.sm,
    },
    footerVersion: {
      ...theme.typography.meta,
      color: theme.colors.textMuted,
      textAlign: 'center',
      paddingTop: theme.spacing.xs,
    },
  });
  return styles;
}
