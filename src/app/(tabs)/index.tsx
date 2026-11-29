import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CategoryGrid } from '@/components/features/CategoryGrid';
import { EmergencyRow } from '@/components/features/EmergencyRow';
import { WelcomeHeader } from '@/components/features/WelcomeHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useStrings } from '@/content/useStrings';
import type { Category } from '@/domain/types';
import { useHomeCategories } from '@/hooks/useCategories';
import { useEmergencyNumbers } from '@/hooks/useEmergencyNumbers';
import { useLifeEvents } from '@/hooks/useLifeEvents';
import { useTheme, type Theme } from '@/theme/useTheme';
import { handleUnimplementedAction } from '@/utils/noopAction';

export default function HomeScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const router = useRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const { data: lifeEvents = [] } = useLifeEvents();
  const { data: homeCategories = [] } = useHomeCategories();
  const { data: emergencyNumbers = [] } = useEmergencyNumbers();

  const handleOpenSearch = useCallback(() => {
    router.navigate('/(tabs)/search');
  }, [router]);

  const handleAllGuides = useCallback(() => {
    handleUnimplementedAction('allGuides');
  }, []);

  const handleSeeAllCategories = useCallback(() => {
    router.navigate('/(tabs)/categories');
  }, [router]);

  const handleSelectCategory = useCallback(
    (category: Category) => {
      router.push({ pathname: '/category/[id]', params: { id: category.id } });
    },
    [router],
  );

  const handleEmergencyPress = useCallback(() => {
    handleUnimplementedAction('emergency');
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <WelcomeHeader editable={false} onPressSearchBar={handleOpenSearch} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <SectionHeader
            title={strings.home.lifeEventsTitle}
            actionLabel={strings.home.allGuides}
            onActionPress={handleAllGuides}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {lifeEvents.map((event) => (
              <Chip
                key={event.id}
                label={event.label}
                variant={event.highlighted ? 'soft' : 'filter'}
                selected={Boolean(event.highlighted)}
                onPress={handleAllGuides}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title={strings.home.citizenServicesTitle}
            actionLabel={strings.home.seeAll}
            onActionPress={handleSeeAllCategories}
          />
          <Card style={styles.categoriesCard}>
            <CategoryGrid
              categories={homeCategories}
              onSelectCategory={handleSelectCategory}
              compact
            />
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeader title={strings.home.emergencyTitle} />
          <EmergencyRow items={emergencyNumbers} onPressItem={handleEmergencyPress} />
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
    section: {
      gap: theme.spacing.sm,
    },
    chipsRow: {
      gap: theme.spacing.sm,
    },
    categoriesCard: {
      padding: theme.spacing.md,
    },
  });
  return styles;
}
