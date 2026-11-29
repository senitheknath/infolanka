import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import type { RecentSearch } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface RecentSearchRowProps {
  item: RecentSearch;
  onPress: (item: RecentSearch) => void;
}

export const RecentSearchRow = React.memo(function RecentSearchRow({
  item,
  onPress,
}: RecentSearchRowProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={item.query}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon name="Clock" size={20} color={theme.colors.textMuted} />
      <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={styles.query}>
        {item.query}
      </Text>
      <Icon name="ChevronRight" size={20} color={theme.colors.textMuted} />
    </Pressable>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    row: {
      minHeight: theme.spacing.tapMin + theme.spacing.xs,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.bgSurface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      gap: theme.spacing.md,
      ...theme.elevation.card,
    },
    query: {
      flex: 1,
      ...theme.typography.agency,
      color: theme.colors.textPrimary,
    },
    pressed: {
      opacity: 0.75,
    },
  });
  return styles;
}
