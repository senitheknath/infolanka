import React, { useMemo, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
}

export const Card = React.memo(function Card({ children, style, noPadding = false }: CardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.card, noPadding ? styles.noPadding : styles.padded, style]}>
      {children}
    </View>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    card: {
      backgroundColor: theme.colors.bgSurface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      ...theme.elevation.card,
    },
    padded: {
      padding: theme.spacing.lg,
    },
    noPadding: {
      padding: 0,
    },
  });
  return styles;
}
