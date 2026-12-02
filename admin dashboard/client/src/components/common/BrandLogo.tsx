import { useApp } from '../../contexts/appContextStore';

export type BrandLogoVariant = 'main' | 'horizontal';

export function BrandLogo({
  size = 34,
  variant = 'main',
  surface = 'auto',
  className = '',
}: {
  size?: number;
  variant?: BrandLogoVariant;
  surface?: 'auto' | 'dark';
  className?: string;
}) {
  const { theme } = useApp();
  const isDark = surface === 'dark' || theme === 'dark';

  if (variant === 'horizontal') {
    const src = isDark ? '/brand/mainW.png' : '/brand/horizontal.png';
    return (
      <img
        src={src}
        alt="TaproFind"
        height={size}
        className={`h-auto w-auto shrink-0 object-contain ${className}`}
        style={{ height: size }}
      />
    );
  }

  const src = isDark ? '/brand/horizontalW.png' : '/brand/main.png';
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
