# Progress Log

## 2026-12-03 — Branding Refresh & Deduplication
- Consolidated all 4 Taprofind logos into a single directory (`client/public/brand/`) with zero duplicate copies across `src/`, `public/`, or `dist/`.
- Centralized all logo metadata and `BRAND_NAME` in `client/src/brand/index.ts` and updated `client/src/components/common/BrandLogo.tsx` and `AuthLayout.tsx` so no component hardcodes a logo path.
- Pointed `client/index.html` favicons, `apple-touch-icon`, `og:image`, and `client/public/manifest.webmanifest` directly to `/brand/main-logo-blue.png` and `/brand/main-logo-white.png`.
- Kept `client/src/assets/auth/BG_main.webp` and `../data/` completely untouched.
- Verified `tsc`, `npm run lint`, `npm test` (`9/9` files, `36/36` tests), `npm run build`, and zero missing asset links in `dist/client/`.
