import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SourceChip } from '@/components/ui/SourceChip';
import type { ServiceItem } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface ResultCardProps {
  item: ServiceItem;
  onPress?: (item: ServiceItem) => void;
}

export const ResultCard = React.memo(function ResultCard({ item, onPress }: ResultCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Card style={styles.card}>
      <Pressable
        onPress={onPress ? () => onPress(item) : undefined}
        accessibilityRole="button"
        accessibilityLabel={`${item.type.toUpperCase()}: ${item.title}, ${item.agency}`}
        style={({ pressed }) => [styles.bodyButton, pressed && styles.pressed]}
      >
        <View style={styles.topRow}>
          <Badge type={item.type} />
          {item.verifiedDate ? (
            <Text maxFontSizeMultiplier={1.25} style={styles.verifiedDate}>
              {item.verifiedDate}
            </Text>
          ) : null}
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.agency}>{item.agency}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </Pressable>

      <View style={styles.sourceRow}>
        <SourceChip sourceDomain={item.sourceDomain} sourceUrl={item.sourceUrl} />
      </View>
    </Card>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    card: {
      gap: theme.spacing.xs,
    },
    bodyButton: {
      minHeight: theme.spacing.tapMin,
      gap: theme.spacing.xs,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xs,
    },
    verifiedDate: {
      ...theme.typography.meta,
      color: theme.colors.textMuted,
    },
    title: {
      ...theme.typography.sectionTitle,
      color: theme.colors.textPrimary,
    },
    agency: {
      ...theme.typography.agency,
      color: theme.colors.textLink,
    },
    description: {
      ...theme.typography.footer,
      color: theme.colors.textSecondary,
    },
    sourceRow: {
      marginTop: theme.spacing.xs,
    },
    pressed: {
      opacity: 0.85,
    },
  });
  return styles;
}
