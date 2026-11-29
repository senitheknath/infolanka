import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  fontFamily?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  options,
  selectedValue,
  onSelect,
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const isSelected = option.value === selectedValue;
        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.segment,
              isSelected && styles.selectedSegment,
              pressed && styles.pressed,
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.25}
              style={[
                styles.label,
                option.value === 'si'
                  ? styles.sinhalaLabel
                  : option.value === 'ta'
                    ? styles.tamilLabel
                    : styles.defaultLabel,
                isSelected ? styles.selectedLabel : styles.unselectedLabel,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    track: {
      flexDirection: 'row',
      backgroundColor: theme.colors.bgCanvas,
      borderRadius: theme.radius.md,
      padding: theme.spacing.xs,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      gap: theme.spacing.xs,
    },
    segment: {
      flex: 1,
      minHeight: theme.spacing.tapMin,
      borderRadius: theme.radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.sm,
    },
    selectedSegment: {
      backgroundColor: theme.colors.actionPrimary,
    },
    label: {
      fontSize: theme.typography.agency.fontSize,
      lineHeight: theme.typography.agency.lineHeight,
    },
    defaultLabel: {
      fontFamily: theme.fontFamilies.headingSemiBold,
    },
    sinhalaLabel: {
      fontFamily: theme.fontFamilies.sinhalaSemiBold,
      lineHeight: theme.typography.sinhalaBody.lineHeight,
    },
    tamilLabel: {
      fontFamily: theme.fontFamilies.tamilSemiBold,
      lineHeight: theme.typography.tamilBody.lineHeight,
    },
    selectedLabel: {
      color: theme.colors.textOnPrimary,
    },
    unselectedLabel: {
      color: theme.colors.textPrimary,
    },
    pressed: {
      opacity: 0.85,
    },
  });
  return styles;
}
