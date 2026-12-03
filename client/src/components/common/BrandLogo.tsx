import type React from 'react';
import { BRAND_NAME, getBrandLogo, type BrandLogoVariant } from '../../brand';
import { useApp } from '../../contexts/appContextStore';

export function BrandLogo({
  size = 34,
  variant = 'main',
  surface = 'auto',
  decorative,
  className = '',
  style,
}: {
  size?: number | null;
  variant?: BrandLogoVariant;
  surface?: 'auto' | 'dark';
  decorative?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { theme } = useApp();
  const isDark = surface === 'dark' || theme === 'dark';
  const asset = getBrandLogo(variant, isDark);

  const isDecorative = decorative ?? variant === 'main';
  const alt = isDecorative ? '' : BRAND_NAME;

  if (variant === 'horizontal') {
    const height = size ?? asset.height;
    const width = size ? Math.round((asset.width / asset.height) * size) : asset.width;
    return (
      <img
        src={asset.src}
        alt={alt}
        aria-hidden={isDecorative || undefined}
        width={width}
        height={height}
        className={`h-auto shrink-0 object-contain ${size ? 'w-auto' : ''} ${className}`.trim()}
        style={size ? { height: size, ...style } : style}
      />
    );
  }

  const dim = size ?? asset.width;
  return (
    <img
      src={asset.src}
      alt={alt}
      aria-hidden={isDecorative || undefined}
      width={dim}
      height={dim}
      className={`shrink-0 object-contain ${className}`.trim()}
      style={size ? { width: size, height: size, ...style } : style}
    />
  );
}
