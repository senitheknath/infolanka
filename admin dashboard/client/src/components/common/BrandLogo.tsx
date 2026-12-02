export type BrandLogoVariant = 'app-icon' | 'pale-blue' | 'navy' | 'mint';

const VARIANT_SRC: Record<BrandLogoVariant, string> = {
  'app-icon': '/brand/taprofind-app-icon.png',
  'pale-blue': '/brand/taprofind-navy-on-pale-blue.png',
  navy: '/brand/taprofind-white-on-navy.png',
  mint: '/brand/taprofind-mint-on-navy.png',
};

export function BrandLogo({
  size = 36,
  variant = 'app-icon',
}: {
  size?: number;
  variant?: BrandLogoVariant;
}) {
  return (
    <img
      src={VARIANT_SRC[variant]}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 object-contain ${variant === 'app-icon' ? '' : 'rounded-[10px]'}`}
      style={{ width: size, height: size }}
    />
  );
}
