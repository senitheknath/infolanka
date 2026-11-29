import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { EmergencyNumber } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';
import { Icon } from './Icon';

export interface EmergencyTileProps {
  item: EmergencyNumber;
  onPress: () => void;
}

export const EmergencyTile = React.memo(function EmergencyTile({
  item,
  onPress,
}: EmergencyTileProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const variantStyle =
    item.variant === 'disaster'
      ? styles.disaster
      : item.variant === 'police'
        ? styles.police
        : styles.ambulance;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.number} ${item.label}`}
      style={({ pressed }) => [styles.tile, variantStyle, pressed && styles.pressed]}
    >
      <Icon name={item.iconName} size={22} color={theme.colors.textOnPrimary} />
      <Text maxFontSizeMultiplier={1.25} style={styles.number}>
        {item.number}
      </Text>
      <Text maxFontSizeMultiplier={1.25} style={styles.label}>
        {item.label}
      </Text>
    </Pressable>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    tile: {
      flex: 1,
      minHeight: 92,
      minWidth: theme.spacing.tapMin,
      borderRadius: theme.radius.lg,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
    },
    ambulance: {
      backgroundColor: theme.colors.semanticSuccess,
    },
    disaster: {
      backgroundColor: theme.colors.semanticWarning,
    },
    police: {
      backgroundColor: theme.colors.semanticDanger,
    },
    number: {
      ...theme.typography.screenTitle,
      color: theme.colors.textOnPrimary,
    },
    label: {
      ...theme.typography.meta,
      color: theme.colors.textOnPrimary,
    },
    pressed: {
      opacity: 0.85,
    },
  });
  return styles;
}
