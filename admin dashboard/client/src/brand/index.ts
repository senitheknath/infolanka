export const BRAND_NAME = 'Taprofind';

export type BrandLogoVariant = 'main' | 'horizontal';

export interface BrandLogoAsset {
  src: string;
  width: number;
  height: number;
}

export const BRAND_LOGOS: Record<
  BrandLogoVariant,
  { light: BrandLogoAsset; dark: BrandLogoAsset }
> = {
  main: {
    light: { src: '/brand/main-logo-blue.png', width: 584, height: 584 },
    dark: { src: '/brand/main-logo-white.png', width: 584, height: 584 },
  },
  horizontal: {
    light: { src: '/brand/horizontal-lockup-blue.png', width: 844, height: 201 },
    dark: { src: '/brand/horizontal-lockup-white.png', width: 844, height: 201 },
  },
};

export function getBrandLogo(variant: BrandLogoVariant, isDark: boolean): BrandLogoAsset {
  return isDark ? BRAND_LOGOS[variant].dark : BRAND_LOGOS[variant].light;
}
