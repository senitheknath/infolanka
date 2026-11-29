import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import type { Category } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface CategoryTileProps {
  category: Category;
  onPress: (category: Category) => void;
  compact?: boolean;
}

export const CategoryTile = React.memo(function CategoryTile({
  category,
  onPress,
  compact = false,
}: CategoryTileProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Pressable
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={category.name}
      style={({ pressed }) => [
        styles.tile,
        compact ? styles.compactTile : styles.fullTile,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconBox}>
        <Icon name={category.iconName} size={22} color={theme.colors.actionPrimary} />
      </View>
      <Text maxFontSizeMultiplier={1.25} numberOfLines={2} style={styles.label}>
        {category.name}
      </Text>
    </Pressable>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    tile: {
      flex: 1,
      minWidth: theme.spacing.tapMin,
      backgroundColor: theme.colors.bgSurface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.sm,
      gap: theme.spacing.sm,
      ...theme.elevation.card,
    },
    compactTile: {
      minHeight: 102,
      paddingVertical: theme.spacing.md,
    },
    fullTile: {
      minHeight: 112,
      paddingVertical: theme.spacing.lg,
    },
    iconBox: {
      width: theme.spacing.tapMin,
      height: theme.spacing.tapMin,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.actionPrimarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      ...theme.typography.meta,
      fontFamily: theme.fontFamilies.headingSemiBold,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    pressed: {
      opacity: 0.8,
    },
  });
  return styles;
}
