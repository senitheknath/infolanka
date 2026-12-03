# Taprofind Admin Dashboard

Admin dashboard for managing Taprofind citizen service guides, agencies, contacts, documents, sources, media, and editorial review workflows.

## Scripts

```bash
npm run dev      # Start server (port 3001) and Vite client concurrently
npm run lint     # Run ESLint across shared, server, and client
npm test         # Run Vitest suite
npm run build    # Build server (tsc) and client (tsc + Vite) into dist/
```

## Branding Assets

All UI logos are centralized in [`client/src/brand/index.ts`](client/src/brand/index.ts) and rendered through [`client/src/components/common/BrandLogo.tsx`](client/src/components/common/BrandLogo.tsx), pointing to a single copy of each file in `client/public/brand/` (reused for UI, favicons, Apple touch icon, manifest, and Open Graph metadata with zero duplicates):

- `client/public/brand/horizontal-lockup-blue.png` / `horizontal-lockup-white.png` — light / dark horizontal wordmark
- `client/public/brand/main-logo-blue.png` / `main-logo-white.png` — light / dark square emblem, favicons, and PWA icon
- **Login backdrop (protected)**: `client/src/assets/auth/BG_main.webp`
- **Content store (protected)**: `../data/` (live JSON content and officer-uploaded `/data/media/`)
