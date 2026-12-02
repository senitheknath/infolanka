export function BrandLogo({ size = 36 }: { size?: number }) {
  return (
    <div
      className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white shadow-sm"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="12" cy="12" r="9" stroke="#0068C4" strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M5.5 17.5A9 9 0 0 0 18.5 17.5"
          stroke="#0095F6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="12" cy="8.25" r="1.15" fill="#005FB8" />
        <path d="M12 11.25V16.25" stroke="#005FB8" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    </div>
  );
}
