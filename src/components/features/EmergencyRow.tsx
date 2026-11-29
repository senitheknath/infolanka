import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { EmergencyTile } from '@/components/ui/EmergencyTile';
import type { EmergencyNumber } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface EmergencyRowProps {
  items: EmergencyNumber[];
  onPressItem: (item: EmergencyNumber) => void;
}

export const EmergencyRow = React.memo(function EmergencyRow({
  items,
  onPressItem,
}: EmergencyRowProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.row}>
      {items.map((item) => (
        <EmergencyTile key={item.id} item={item} onPress={() => onPressItem(item)} />
      ))}
    </View>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
  });
  return styles;
}
