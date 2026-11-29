import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface ChipProps {
  label: string;
  selected?: boolean;
  variant?: 'filter' | 'soft' | 'popular';
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
}

export const Chip = React.memo(function Chip({
  label,
  selected = false,
  variant = 'filter',
  onPress,
  accessibilityLabel,
  testID,
}: ChipProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const pillVariantStyle =
    variant === 'popular'
      ? styles.popularPill
      : variant === 'soft'
        ? styles.softPill
        : selected
          ? styles.selectedFilterPill
          : styles.unselectedFilterPill;

  const textVariantStyle =
    variant === 'popular'
      ? styles.popularText
      : variant === 'soft'
        ? styles.softText
        : selected
          ? styles.selectedFilterText
          : styles.unselectedFilterText;

  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.touchTarget, pressed && styles.pressed]}
    >
      <View style={[styles.pillBase, pillVariantStyle]}>
        <Text maxFontSizeMultiplier={1.25} style={[styles.labelBase, textVariantStyle]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    touchTarget: {
      minHeight: theme.spacing.tapMin,
      minWidth: theme.spacing.tapMin,
      justifyContent: 'center',
    },
    pillBase: {
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selectedFilterPill: {
      backgroundColor: theme.colors.actionPrimary,
      borderColor: theme.colors.actionPrimary,
    },
    unselectedFilterPill: {
      backgroundColor: theme.colors.bgSurface,
      borderColor: theme.colors.borderSubtle,
    },
    softPill: {
      backgroundColor: theme.colors.actionPrimarySoft,
      borderColor: theme.colors.actionPrimary,
    },
    popularPill: {
      backgroundColor: theme.colors.bgSurfaceSubtle,
      borderColor: theme.colors.borderSubtle,
    },
    labelBase: {
      ...theme.typography.footer,
      fontFamily: theme.fontFamilies.bodyMedium,
    },
    selectedFilterText: {
      color: theme.colors.textOnPrimary,
      fontFamily: theme.fontFamilies.headingSemiBold,
    },
    unselectedFilterText: {
      color: theme.colors.textPrimary,
    },
    softText: {
      color: theme.colors.actionPrimary,
      fontFamily: theme.fontFamilies.bodyMedium,
    },
    popularText: {
      color: theme.colors.textLink,
      fontFamily: theme.fontFamilies.bodyMedium,
    },
    pressed: {
      opacity: 0.8,
    },
  });
  return styles;
}
