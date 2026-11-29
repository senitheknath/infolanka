import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ResultCard } from '@/components/features/ResultCard';
import { Chip } from '@/components/ui/Chip';
import { GradientHeader } from '@/components/ui/GradientHeader';
import { TabBar } from '@/components/ui/TabBar';
import { useStrings } from '@/content/useStrings';
import { KNOWN_CATEGORY_IDS } from '@/data/mock/categories';
import type { ServiceItem } from '@/domain/types';
import { useCategory } from '@/hooks/useCategories';
import { useCategoryServices } from '@/hooks/useCategoryServices';
import { useTheme, type Theme } from '@/theme/useTheme';
import { handleUnimplementedAction } from '@/utils/noopAction';

export default function CategoryDetailScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const params = useLocalSearchParams<{ id?: string }>();
  const rawId = typeof params.id === 'string' ? params.id : '';
  const validCategoryId = KNOWN_CATEGORY_IDS.has(rawId) ? rawId : 'identity-civil';

  const [selectedFilter, setSelectedFilter] = useState('all');

  const { data: category } = useCategory(validCategoryId);
  const { data: services = [] } = useCategoryServices(validCategoryId, selectedFilter);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handlePressCard = useCallback((_item: ServiceItem) => {
    handleUnimplementedAction('serviceDetail');
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ServiceItem }) => <ResultCard item={item} onPress={handlePressCard} />,
    [handlePressCard],
  );

  const headerTitle = category?.fullTitle ?? category?.name ?? '';
  const headerSubtitle = category
    ? `${category.guideCount} ${strings.categories.guidesSuffix}`
    : undefined;
  const subFilters = category?.subFilters ?? [];

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <GradientHeader title={headerTitle} subtitle={headerSubtitle} onBackPress={handleBack} />

      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {subFilters.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {subFilters.map((chip) => (
                  <Chip
                    key={chip.id}
                    label={chip.label}
                    variant="filter"
                    selected={selectedFilter === chip.id}
                    onPress={() => setSelectedFilter(chip.id)}
                  />
                ))}
              </ScrollView>
            ) : null}
            <Text accessibilityRole="header" style={styles.sectionHeading}>
              {strings.categories.popularServicesTitle}
            </Text>
          </View>
        }
      />

      <TabBar activeTab="categories" />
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
    listHeader: {
      gap: theme.spacing.md,
    },
    chipsRow: {
      gap: theme.spacing.sm,
    },
    sectionHeading: {
      ...theme.typography.sectionTitle,
      color: theme.colors.textPrimary,
    },
  });
  return styles;
}
