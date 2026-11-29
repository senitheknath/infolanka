import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { OnboardingStep } from '@/domain/types';
import { useTheme, type Theme } from '@/theme/useTheme';

export interface StepListProps {
  steps: readonly OnboardingStep[];
}

export const StepList = React.memo(function StepList({ steps }: StepListProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <View key={step.stepNumber} style={styles.stepRow}>
            <View style={styles.timelineCol}>
              <View style={styles.circle}>
                <Text maxFontSizeMultiplier={1.2} style={styles.circleNumber}>
                  {step.stepNumber}
                </Text>
              </View>
              {!isLast ? <View style={styles.connectorLine} /> : null}
            </View>
            <View style={[styles.textCol, isLast ? styles.lastTextCol : styles.spacedTextCol]}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    container: {
      width: '100%',
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: theme.spacing.md,
    },
    timelineCol: {
      width: 32,
      alignItems: 'center',
    },
    circle: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.actionPrimary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    circleNumber: {
      ...theme.typography.footer,
      fontFamily: theme.fontFamilies.headingBold,
      color: theme.colors.textOnPrimary,
    },
    connectorLine: {
      width: 2,
      flex: 1,
      minHeight: theme.spacing['2xl'],
      backgroundColor: theme.colors.borderSubtle,
      marginVertical: theme.spacing.xs,
    },
    textCol: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    spacedTextCol: {
      paddingBottom: theme.spacing['2xl'],
    },
    lastTextCol: {
      paddingBottom: 0,
    },
    stepTitle: {
      ...theme.typography.sectionTitle,
      color: theme.colors.textPrimary,
    },
    stepDescription: {
      ...theme.typography.footer,
      color: theme.colors.textSecondary,
    },
  });
  return styles;
}
