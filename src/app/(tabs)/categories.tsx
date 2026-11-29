import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CategoryGrid } from '@/components/features/CategoryGrid';
import { GradientHeader } from '@/components/ui/GradientHeader';
import { useStrings } from '@/content/useStrings';
import type { Category } from '@/domain/types';
import { useCategories } from '@/hooks/useCategories';
import { useTheme, type Theme } from '@/theme/useTheme';

export default function CategoriesScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const { data: categories = [] } = useCategories();

  const handleSelectCategory = useCallback(
    (category: Category) => {
      router.push({ pathname: '/category/[id]', params: { id: category.id } });
    },
    [router],
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <GradientHeader title={strings.categories.headerTitle} />
      <View style={styles.gridWrapper}>
        <CategoryGrid categories={categories} onSelectCategory={handleSelectCategory} scrollable />
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.bgCanvas,
    },
    gridWrapper: {
      flex: 1,
    },
  });
  return styles;
}
