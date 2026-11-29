import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { RecentSearchRow } from '@/components/features/RecentSearchRow';
import { WelcomeHeader } from '@/components/features/WelcomeHeader';
import { Chip } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useStrings } from '@/content/useStrings';
import type { RecentSearch, ServiceType } from '@/domain/types';
import { usePopularSearches, useRecentSearches } from '@/hooks/useSearch';
import { useTheme, type Theme } from '@/theme/useTheme';
import { handleUnimplementedAction } from '@/utils/noopAction';
import { sanitizeQuery } from '@/utils/sanitizeQuery';

type FilterChipKey = 'all' | ServiceType;

export default function SearchScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [queryText, setQueryText] = useState('');
  const [selectedType, setSelectedType] = useState<FilterChipKey>('all');

  const { data: recentSearches = [] } = useRecentSearches();
  const { data: popularSearches = [] } = usePopularSearches();

  const navigateToResults = useCallback(
    (rawQuery: string) => {
      const sanitized = sanitizeQuery(rawQuery);
      if (!sanitized) {
        return;
      }
      router.push({
        pathname: '/search-results',
        params: { q: sanitized, type: selectedType },
      });
    },
    [router, selectedType],
  );

  const handleSubmit = useCallback(() => {
    navigateToResults(queryText);
  }, [navigateToResults, queryText]);

  const handleSelectRecent = useCallback(
    (item: RecentSearch) => {
      navigateToResults(item.query);
    },
    [navigateToResults],
  );

  const handleLanguageChipPress = useCallback(() => {
    handleUnimplementedAction('searchFilter');
  }, []);

  const filterChips: { key: FilterChipKey; label: string }[] = useMemo(
    () => [
      { key: 'all', label: strings.search.filters.all },
      { key: 'guide', label: strings.search.filters.guide },
      { key: 'form', label: strings.search.filters.form },
      { key: 'gazette', label: strings.search.filters.gazette },
    ],
    [strings],
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <WelcomeHeader
        editable
        query={queryText}
        onChangeQuery={setQueryText}
        onSubmitSearch={handleSubmit}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>{strings.search.filterLabel}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {filterChips.map((chip) => (
              <Chip
                key={chip.key}
                label={chip.label}
                variant="filter"
                selected={selectedType === chip.key}
                onPress={() => setSelectedType(chip.key)}
              />
            ))}
            {/* TODO(design): 5th chip clipped on Page 6 starting with "En" */}
            <Chip
              label={strings.search.filters.languageEn}
              variant="soft"
              selected
              onPress={handleLanguageChipPress}
            />
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader title={strings.search.recentSearchesTitle} />
          <View style={styles.recentList}>
            {recentSearches.map((item) => (
              <RecentSearchRow key={item.id} item={item} onPress={handleSelectRecent} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title={strings.search.popularSearchesTitle} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {popularSearches.map((item) => (
              <Chip
                key={item.id}
                label={item.label}
                variant="popular"
                onPress={() => navigateToResults(item.query)}
              />
            ))}
          </ScrollView>
        </View>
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
    filterSection: {
      gap: theme.spacing.xs,
    },
    filterLabel: {
      ...theme.typography.footer,
      color: theme.colors.textSecondary,
    },
    chipsRow: {
      gap: theme.spacing.sm,
    },
    section: {
      gap: theme.spacing.sm,
    },
    recentList: {
      gap: theme.spacing.md,
    },
  });
  return styles;
}
