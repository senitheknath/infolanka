export type ThemeMode = 'light' | 'dark' | 'highContrast';

export interface ColorPalette {
  bgCanvas: string;
  bgSurface: string;
  bgSurfaceSubtle: string;
  bgHeaderTop: string;
  bgHeaderBottom: string;
  actionPrimary: string;
  actionPrimarySoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textLink: string;
  textOnHeader: string;
  textOnPrimary: string;
  borderSubtle: string;
  semanticSuccess: string;
  semanticWarning: string;
  semanticDanger: string;
  semanticInfoPurple: string;
  badgeGuideBg: string;
  badgeFormBg: string;
  badgeGazetteBg: string;
  dotInactive: string;
  headerOverlay: string;
  shadowColor: string;
}

/**
 * Color tokens from the Design System board (light, dark, highContrast).
 * Light hexes not printed verbatim in the board description were sampled directly
 * from the board swatches and lossless screen captures, verified for WCAG AA (>= 4.5:1).
 */
export const colorTokens: Record<ThemeMode, ColorPalette> = {
  light: {
    bgCanvas: '#F4F7FB',
    bgSurface: '#FFFFFF',
    bgSurfaceSubtle: '#EEF7FF',
    bgHeaderTop: '#0095F6',
    bgHeaderBottom: '#0068C4',
    actionPrimary: '#005FB8',
    actionPrimarySoft: '#DCEEFF',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#5D697B',
    textLink: '#005FB8',
    textOnHeader: '#FFFFFF',
    textOnPrimary: '#FFFFFF',
    borderSubtle: '#E2E8F0',
    semanticSuccess: '#117A37',
    semanticWarning: '#B45309',
    semanticDanger: '#C81E1E',
    semanticInfoPurple: '#6C2BD9',
    badgeGuideBg: '#DEEFFE',
    badgeFormBg: '#ECF9F3',
    badgeGazetteBg: '#F2ECFC',
    dotInactive: '#CBD5E1',
    headerOverlay: 'rgba(255, 255, 255, 0.22)',
    shadowColor: '#0F172A',
  },
  dark: {
    bgCanvas: '#0A121E',
    bgSurface: '#131E32',
    bgSurfaceSubtle: '#1C2A40',
    bgHeaderTop: '#02469A',
    bgHeaderBottom: '#0C1222',
    actionPrimary: '#0592FE',
    actionPrimarySoft: '#1C2A42',
    textPrimary: '#F4F7FE',
    textSecondary: '#CBD5E1',
    textMuted: '#94A2B9',
    textLink: '#BBDDFF',
    textOnHeader: '#FFFFFF',
    textOnPrimary: '#FFFFFF',
    borderSubtle: '#293855',
    semanticSuccess: '#71E6B2',
    semanticWarning: '#FEB977',
    semanticDanger: '#FDA5AD',
    semanticInfoPurple: '#BEDBFC',
    badgeGuideBg: '#1C2A42',
    badgeFormBg: '#123828',
    badgeGazetteBg: '#2A1E46',
    dotInactive: '#475569',
    headerOverlay: 'rgba(255, 255, 255, 0.16)',
    shadowColor: '#000000',
  },
  highContrast: {
    bgCanvas: '#FFFFFF',
    bgSurface: '#FFFFFF',
    bgSurfaceSubtle: '#ECF0F8',
    bgHeaderTop: '#074399',
    bgHeaderBottom: '#02449A',
    actionPrimary: '#01449F',
    actionPrimarySoft: '#DDEFFF',
    textPrimary: '#000004',
    textSecondary: '#0E192B',
    textMuted: '#1E2A3A',
    textLink: '#03449C',
    textOnHeader: '#FFFFFF',
    textOnPrimary: '#FFFFFF',
    borderSubtle: '#0F1927',
    semanticSuccess: '#127937',
    semanticWarning: '#7C300C',
    semanticDanger: '#BE2522',
    semanticInfoPurple: '#682DD8',
    badgeGuideBg: '#DDEFFF',
    badgeFormBg: '#E6F7ED',
    badgeGazetteBg: '#EFE8FC',
    dotInactive: '#64748B',
    headerOverlay: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#000000',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  '2xl': 24,
  '3xl': 32,
  tapMin: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999,
} as const;

export const fontFamilies = {
  headingBold: 'PlusJakartaSans_700Bold',
  headingSemiBold: 'PlusJakartaSans_600SemiBold',
  headingMedium: 'PlusJakartaSans_500Medium',
  bodyRegular: 'NotoSans_400Regular',
  bodyMedium: 'NotoSans_500Medium',
  bodySemiBold: 'NotoSans_600SemiBold',
  bodyBold: 'NotoSans_700Bold',
  sinhalaRegular: 'Yaldevi_400Regular',
  sinhalaSemiBold: 'Yaldevi_600SemiBold',
  sinhalaBold: 'Yaldevi_700Bold',
  tamilRegular: 'NotoSansTamil_400Regular',
  tamilSemiBold: 'NotoSansTamil_600SemiBold',
  tamilBold: 'NotoSansTamil_700Bold',
} as const;

export const typography = {
  appTitle: {
    fontFamily: fontFamilies.headingBold,
    fontSize: 24,
    lineHeight: 34,
  },
  screenTitle: {
    fontFamily: fontFamilies.headingBold,
    fontSize: 20,
    lineHeight: 28,
  },
  sectionTitle: {
    fontFamily: fontFamilies.headingSemiBold,
    fontSize: 17,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 16,
    lineHeight: 26,
  },
  bodyMedium: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: 16,
    lineHeight: 26,
  },
  agency: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 14,
    lineHeight: 22,
  },
  meta: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  sinhalaHeading: {
    fontFamily: fontFamilies.sinhalaBold,
    fontSize: 18,
    lineHeight: 31, // ~1.71x line height for Sinhala script clearance
  },
  sinhalaBody: {
    fontFamily: fontFamilies.sinhalaRegular,
    fontSize: 16,
    lineHeight: 27, // ~1.71x line height
  },
  tamilHeading: {
    fontFamily: fontFamilies.tamilBold,
    fontSize: 17,
    lineHeight: 29, // ~1.71x line height for Tamil script clearance
  },
  tamilBody: {
    fontFamily: fontFamilies.tamilRegular,
    fontSize: 16,
    lineHeight: 27, // ~1.71x line height
  },
} as const;

export const elevation = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;
