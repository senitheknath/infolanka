import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ResultCard } from '@/components/features/ResultCard';
import { GradientHeader } from '@/components/ui/GradientHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { TabBar } from '@/components/ui/TabBar';
import { useStrings } from '@/content/useStrings';
import type { ServiceItem, ServiceType } from '@/domain/types';
import { useSearch } from '@/hooks/useSearch';
import { useTheme, type Theme } from '@/theme/useTheme';
import { handleUnimplementedAction } from '@/utils/noopAction';
import { sanitizeQuery } from '@/utils/sanitizeQuery';

function parseServiceTypeParam(value: string | undefined): ServiceType | 'all' {
  if (value === 'guide' || value === 'form' || value === 'gazette') {
    return value;
  }
  return 'all';
}

export default function SearchResultsScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const params = useLocalSearchParams<{ q?: string; type?: string }>();
  const initialQuery = sanitizeQuery(params.q ?? '') || 'renew passport';
  const filterType = parseServiceTypeParam(params.type);

  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);

  const { data: searchResult } = useSearch(submittedQuery, { type: filterType });

  const handleSubmit = useCallback(() => {
    const clean = sanitizeQuery(inputQuery);
    if (clean) {
      setSubmittedQuery(clean);
    }
  }, [inputQuery]);

  const handleMic = useCallback(() => handleUnimplementedAction('voiceSearch'), []);
  const handleFilter = useCallback(() => handleUnimplementedAction('searchFilter'), []);
  const handlePressCard = useCallback((_item: ServiceItem) => {
    handleUnimplementedAction('serviceDetail');
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ServiceItem }) => <ResultCard item={item} onPress={handlePressCard} />,
    [handlePressCard],
  );

  const items = searchResult?.items ?? [];
  const totalCount = searchResult?.totalCount ?? 0;
  const displayQuery = searchResult?.query ?? submittedQuery;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <GradientHeader>
        <SearchBar
          editable
          value={inputQuery}
          onChangeText={setInputQuery}
          onSubmit={handleSubmit}
          onPressMic={handleMic}
          onPressFilter={handleFilter}
        />
      </GradientHeader>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.resultsCount}>
            {`${totalCount} ${strings.search.resultsCountSuffix} "${displayQuery}"`}
          </Text>
        }
      />

      <TabBar activeTab="search" />
    </View>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.bgCanvas,
    },
    listContent: {
      padding: theme.spacing.lg,
      gap: theme.spacing.md,
    },
    resultsCount: {
      ...theme.typography.footer,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xs,
    },
  });
  return styles;
}
