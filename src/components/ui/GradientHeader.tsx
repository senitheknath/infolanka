import React, { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStrings } from '@/content/useStrings';
import { useTheme, type Theme } from '@/theme/useTheme';
import { Icon } from './Icon';

export interface GradientHeaderProps {
  title?: string;
  subtitle?: string;
  onBackPress?: () => void;
  children?: ReactNode;
}

export const GradientHeader = React.memo(function GradientHeader({
  title,
  subtitle,
  onBackPress,
  children,
}: GradientHeaderProps) {
  const theme = useTheme();
  const strings = useStrings();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <LinearGradient
      colors={[theme.colors.bgHeaderTop, theme.colors.bgHeaderBottom]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.gradient}
    >
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <View style={styles.content}>
          {title ? (
            <View style={styles.titleRow}>
              {onBackPress ? (
                <Pressable
                  onPress={onBackPress}
                  accessibilityRole="button"
                  accessibilityLabel={strings.common.backA11y}
                  style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
                >
                  <Icon name="ChevronLeft" size={24} color={theme.colors.textOnHeader} />
                </Pressable>
              ) : null}
              <View style={styles.titleTextGroup}>
                <Text accessibilityRole="header" style={styles.title}>
                  {title}
                </Text>
                {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
              </View>
            </View>
          ) : null}
          {children}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    gradient: {
      borderBottomLeftRadius: theme.radius.xl,
      borderBottomRightRadius: theme.radius.xl,
    },
    safeArea: {
      width: '100%',
    },
    content: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing['2xl'],
      gap: theme.spacing.md,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    backButton: {
      minWidth: theme.spacing.tapMin,
      minHeight: theme.spacing.tapMin,
      marginLeft: -theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleTextGroup: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    title: {
      ...theme.typography.screenTitle,
      color: theme.colors.textOnHeader,
    },
    subtitle: {
      ...theme.typography.footer,
      color: theme.colors.textOnHeader,
      opacity: 0.92,
    },
    pressed: {
      opacity: 0.75,
    },
  });
  return styles;
}
