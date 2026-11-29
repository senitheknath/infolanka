import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { IconName } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';
import { Icon } from './Icon';

export interface ListRowProps {
  iconName: IconName;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showDivider?: boolean;
  accessibilityLabel?: string;
}

export const ListRow = React.memo(function ListRow({
  iconName,
  title,
  subtitle,
  onPress,
  showDivider = false,
  accessibilityLabel,
}: ListRowProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const computedA11yLabel = accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={computedA11yLabel}
      style={({ pressed }) => [
        styles.row,
        showDivider && styles.divider,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconContainer}>
        <Icon name={iconName} size={20} color={theme.colors.actionPrimary} />
      </View>
      <View style={styles.textContainer}>
        <Text maxFontSizeMultiplier={1.3} style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text maxFontSizeMultiplier={1.3} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Icon name="ChevronRight" size={20} color={theme.colors.textMuted} />
    </Pressable>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    row: {
      minHeight: theme.spacing.tapMin + theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      gap: theme.spacing.md,
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderSubtle,
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.actionPrimarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textContainer: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    title: {
      ...theme.typography.sectionTitle,
      color: theme.colors.textPrimary,
    },
    subtitle: {
      ...theme.typography.footer,
      color: theme.colors.textMuted,
    },
    pressed: {
      opacity: 0.75,
    },
  });
  return styles;
}
