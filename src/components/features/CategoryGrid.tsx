import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { Category } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';
import { CategoryTile } from './CategoryTile';

export interface CategoryGridProps {
  categories: Category[];
  onSelectCategory: (category: Category) => void;
  scrollable?: boolean;
  compact?: boolean;
}

const NUM_COLUMNS = 3;

export const CategoryGrid = React.memo(function CategoryGrid({
  categories,
  onSelectCategory,
  scrollable = false,
  compact = false,
}: CategoryGridProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const rows = useMemo(() => {
    const chunked: Category[][] = [];
    for (let i = 0; i < categories.length; i += NUM_COLUMNS) {
      chunked.push(categories.slice(i, i + NUM_COLUMNS));
    }
    return chunked;
  }, [categories]);

  const renderTile = useCallback(
    ({ item }: { item: Category }) => (
      <CategoryTile category={item} onPress={onSelectCategory} compact={compact} />
    ),
    [compact, onSelectCategory],
  );

  if (scrollable) {
    return (
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        numColumns={NUM_COLUMNS}
        renderItem={renderTile}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    );
  }

  return (
    <View style={styles.staticContainer}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.staticRow}>
          {row.map((category) => (
            <CategoryTile
              key={category.id}
              category={category}
              onPress={onSelectCategory}
              compact={compact}
            />
          ))}
        </View>
      ))}
    </View>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    staticContainer: {
      gap: theme.spacing.sm,
    },
    staticRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    columnWrapper: {
      gap: theme.spacing.md,
    },
    listContent: {
      padding: theme.spacing.lg,
      gap: theme.spacing.md,
    },
  });
  return styles;
}
