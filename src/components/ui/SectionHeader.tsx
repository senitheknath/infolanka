import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export const SectionHeader = React.memo(function SectionHeader({
  title,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.actionText}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: theme.spacing.tapMin,
    },
    title: {
      ...theme.typography.sectionTitle,
      color: theme.colors.textPrimary,
      flex: 1,
    },
    actionButton: {
      minHeight: theme.spacing.tapMin,
      minWidth: theme.spacing.tapMin,
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingLeft: theme.spacing.sm,
    },
    actionText: {
      ...theme.typography.footer,
      fontFamily: theme.fontFamilies.headingSemiBold,
      color: theme.colors.textLink,
    },
    pressed: {
      opacity: 0.75,
    },
  });
  return styles;
}
