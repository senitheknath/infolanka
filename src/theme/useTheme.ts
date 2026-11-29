import {
  colorTokens,
  elevation,
  fontFamilies,
  radius,
  spacing,
  typography,
  type ColorPalette,
  type ThemeMode,
} from './tokens';

export interface Theme {
  mode: ThemeMode;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  fontFamilies: typeof fontFamilies;
  elevation: typeof elevation;
}

function getPalette(mode: ThemeMode): ColorPalette {
  switch (mode) {
    case 'dark':
      return colorTokens.dark;
    case 'highContrast':
      return colorTokens.highContrast;
    case 'light':
    default:
      return colorTokens.light;
  }
}

/**
 * Returns the active design system theme.
 * Stage 1 ships Light mode by default (no theme-toggle UI in screenshots),
 * while preserving Dark and High-Contrast palettes in tokens.ts.
 */
export function useTheme(mode: ThemeMode = 'light'): Theme {
  return {
    mode,
    colors: getPalette(mode),
    spacing,
    radius,
    typography,
    fontFamilies,
    elevation,
  };
}
