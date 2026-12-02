export type BrandLogoVariant = 'app-icon' | 'wordmark' | 'pale-blue' | 'navy' | 'mint';

const VARIANT_SRC: Record<BrandLogoVariant, string> = {
  'app-icon': '/brand/taprofind-monogram.png',
  wordmark: '/brand/taprofind-wordmark.png',
  'pale-blue': '/brand/taprofind-navy-on-pale-blue.png',
  navy: '/brand/taprofind-white-on-navy.png',
  mint: '/brand/taprofind-mint-on-navy.png',
};

export function BrandLogo({
  size = 34,
  variant = 'app-icon',
  className = '',
}: {
  size?: number;
  variant?: BrandLogoVariant;
  className?: string;
}) {
  if (variant === 'wordmark') {
    return (
      <img
        src={VARIANT_SRC.wordmark}
        alt="TaproFind"
        height={size}
        className={`h-auto w-auto shrink-0 object-contain rounded-[6px] bg-white/95 px-1.5 py-0.5 ${className}`}
        style={{ height: size }}
      />
    );
  }

  return (
    <img
      src={VARIANT_SRC[variant]}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 object-contain rounded-[8px] border border-[var(--color-border-subtle)] bg-white p-0.5 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
