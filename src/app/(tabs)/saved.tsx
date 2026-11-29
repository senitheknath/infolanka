import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GradientHeader } from '@/components/ui/GradientHeader';
import { useStrings } from '@/content/useStrings';
import { useTheme, type Theme } from '@/theme/useTheme';

/**
 * Saved tab shell (Stage 1).
 * TODO(design): No design screenshot was provided for Saved; rendering shared header on canvas only.
 */
export default function SavedScreen() {
  const theme = useTheme();
  const strings = useStrings();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <GradientHeader title={strings.saved.headerTitle} />
      <View style={styles.canvas} />
    </View>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.bgCanvas,
    },
    canvas: {
      flex: 1,
    },
  });
  return styles;
}
