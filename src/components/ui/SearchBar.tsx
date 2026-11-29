import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStrings } from '@/content/useStrings';
import { useTheme, type Theme } from '@/theme/useTheme';
import { MAX_QUERY_LENGTH } from '@/utils/sanitizeQuery';
import { Icon } from './Icon';

export interface SearchBarProps {
  value?: string;
  placeholder?: string;
  editable?: boolean;
  onChangeText?: (text: string) => void;
  onSubmit?: () => void;
  onPressBar?: () => void;
  onPressMic?: () => void;
  onPressFilter?: () => void;
  accessibilityLabel?: string;
}

export const SearchBar = React.memo(function SearchBar({
  value = '',
  placeholder,
  editable = true,
  onChangeText,
  onSubmit,
  onPressBar,
  onPressMic,
  onPressFilter,
  accessibilityLabel,
}: SearchBarProps) {
  const theme = useTheme();
  const strings = useStrings();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const resolvedPlaceholder = placeholder ?? strings.header.searchPlaceholder;

  return (
    <View style={styles.container}>
      <View style={styles.searchIconWrapper}>
        <Icon name="Search" size={20} color={theme.colors.textPrimary} />
      </View>

      {editable ? (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder={resolvedPlaceholder}
          placeholderTextColor={theme.colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          maxLength={MAX_QUERY_LENGTH}
          maxFontSizeMultiplier={1.25}
          accessibilityLabel={accessibilityLabel ?? resolvedPlaceholder}
          style={styles.input}
        />
      ) : (
        <Pressable
          onPress={onPressBar}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? resolvedPlaceholder}
          style={({ pressed }) => [styles.pressablePlaceholder, pressed && styles.pressed]}
        >
          <Text maxFontSizeMultiplier={1.25} numberOfLines={1} style={styles.placeholderText}>
            {value || resolvedPlaceholder}
          </Text>
        </Pressable>
      )}

      <Pressable
        onPress={onPressMic}
        accessibilityRole="button"
        accessibilityLabel={strings.header.micA11y}
        style={({ pressed }) => [styles.actionIconButton, pressed && styles.pressed]}
      >
        <Icon name="Mic" size={20} color={theme.colors.textPrimary} />
      </Pressable>

      <Pressable
        onPress={onPressFilter}
        accessibilityRole="button"
        accessibilityLabel={strings.header.filterA11y}
        style={({ pressed }) => [styles.actionIconButton, pressed && styles.pressed]}
      >
        <Icon name="Filter" size={20} color={theme.colors.textPrimary} />
      </Pressable>
    </View>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    container: {
      minHeight: theme.spacing.tapMin + theme.spacing.xs,
      backgroundColor: theme.colors.bgSurface,
      borderRadius: theme.radius.md,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: theme.spacing.md,
      paddingRight: theme.spacing.xs,
      ...theme.elevation.card,
    },
    searchIconWrapper: {
      marginRight: theme.spacing.sm,
    },
    input: {
      flex: 1,
      minHeight: theme.spacing.tapMin,
      ...theme.typography.agency,
      color: theme.colors.textPrimary,
      paddingVertical: theme.spacing.sm,
    },
    pressablePlaceholder: {
      flex: 1,
      minHeight: theme.spacing.tapMin,
      justifyContent: 'center',
    },
    placeholderText: {
      ...theme.typography.agency,
      color: theme.colors.textMuted,
    },
    actionIconButton: {
      minWidth: theme.spacing.tapMin,
      minHeight: theme.spacing.tapMin,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.7,
    },
  });
  return styles;
}
