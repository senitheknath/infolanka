import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GradientHeader } from '@/components/ui/GradientHeader';
import { Icon } from '@/components/ui/Icon';
import { SearchBar } from '@/components/ui/SearchBar';
import { useStrings } from '@/content/useStrings';
import type { LanguageCode } from '@/domain/types';
import { usePreferencesStore } from '@/store/preferences';
import { useTheme, type Theme } from '@/theme/useTheme';
import { handleUnimplementedAction } from '@/utils/noopAction';

export interface WelcomeHeaderProps {
  editable: boolean;
  query?: string;
  onChangeQuery?: (text: string) => void;
  onSubmitSearch?: () => void;
  onPressSearchBar?: () => void;
}

function getLanguageBadgeLabel(
  code: LanguageCode,
  map: { readonly en: string; readonly si: string; readonly ta: string },
): string {
  switch (code) {
    case 'si':
      return map.si;
    case 'ta':
      return map.ta;
    case 'en':
    default:
      return map.en;
  }
}

export const WelcomeHeader = React.memo(function WelcomeHeader({
  editable,
  query,
  onChangeQuery,
  onSubmitSearch,
  onPressSearchBar,
}: WelcomeHeaderProps) {
  const theme = useTheme();
  const strings = useStrings();
  const selectedLanguage = usePreferencesStore((s) => s.selectedLanguage);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const langBadge = getLanguageBadgeLabel(selectedLanguage, strings.header.languageBadge);

  const handleAvatar = useCallback(() => handleUnimplementedAction('avatar'), []);
  const handleNotifications = useCallback(() => handleUnimplementedAction('notifications'), []);
  const handleMic = useCallback(() => handleUnimplementedAction('voiceSearch'), []);
  const handleFilter = useCallback(() => handleUnimplementedAction('searchFilter'), []);

  return (
    <GradientHeader>
      <View style={styles.topRow}>
        <View style={styles.leftGroup}>
          {/* TODO(design): White circle avatar placeholder (no avatar graphic provided) */}
          <Pressable
            onPress={handleAvatar}
            accessibilityRole="button"
            accessibilityLabel={strings.header.avatarA11y}
            style={({ pressed }) => [styles.avatarTouch, pressed && styles.pressed]}
          >
            <View style={styles.avatarCircle} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.welcomeText}>
            {strings.header.welcome}
          </Text>
        </View>

        <View style={styles.rightGroup}>
          <View
            style={styles.langPill}
            accessible
            accessibilityLabel={`${strings.header.languagePillA11y}: ${langBadge}`}
          >
            <Icon name="Globe" size={16} color={theme.colors.textOnHeader} />
            <Text maxFontSizeMultiplier={1.2} style={styles.langPillText}>
              {langBadge}
            </Text>
          </View>

          <Pressable
            onPress={handleNotifications}
            accessibilityRole="button"
            accessibilityLabel={strings.header.notificationsA11y}
            style={({ pressed }) => [styles.bellButton, pressed && styles.pressed]}
          >
            <Icon name="Bell" size={22} color={theme.colors.textOnHeader} />
          </Pressable>
        </View>
      </View>

      <SearchBar
        editable={editable}
        value={query}
        onChangeText={onChangeQuery}
        onSubmit={onSubmitSearch}
        onPressBar={onPressSearchBar}
        onPressMic={handleMic}
        onPressFilter={handleFilter}
      />
    </GradientHeader>
  );
});

function createStyles(theme: Theme) {
  const styles = StyleSheet.create({
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    leftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    avatarTouch: {
      minWidth: theme.spacing.tapMin,
      minHeight: theme.spacing.tapMin,
      justifyContent: 'center',
    },
    avatarCircle: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.bgSurface,
    },
    welcomeText: {
      ...theme.typography.screenTitle,
      color: theme.colors.textOnHeader,
    },
    rightGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    langPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.headerOverlay,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    langPillText: {
      ...theme.typography.meta,
      fontFamily: theme.fontFamilies.headingSemiBold,
      color: theme.colors.textOnHeader,
    },
    bellButton: {
      minWidth: theme.spacing.tapMin,
      minHeight: theme.spacing.tapMin,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.75,
    },
  });
  return styles;
}
