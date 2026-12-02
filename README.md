# Sri Lanka Information Center (`taprofind`)

A React Native + Expo (TypeScript strict mode) mobile application providing a search-first, accessible guide to Sri Lankan public services, guides, forms, gazettes, and emergency contacts.

> **Stage 1 Scope:** Offline, hardcoded sample data matching the 7 design screenshots (`Pages 1, 2, 4, 5, 6, 7, 8, 9, 10` + Design System board). No live network calls, no analytics, and zero runtime permissions.

---

## Run Instructions

### Prerequisites

- Node.js 20+ and npm 10+
- Expo CLI (`npx expo`) / iOS Simulator / Android Emulator / Expo Go

### Setup & Commands

```bash
# 1. Install pinned dependencies
npm install

# 2. Optional: copy environment template (Stage 1 works offline with defaults)
cp .env.example .env

# 3. Start Expo development server
npm start

# 4. Run on Android / iOS / Web
npm run android
npm run ios
npm run web

# 5. Verification checks
npm run typecheck
npm run lint
npm test
npm audit
```

---

## Architecture

Screens are thin Expo Router views that consume **React Query hooks** (`src/hooks/*`), which call **service interfaces** (`src/services/*`) resolved in one place (`src/services/index.ts`). UI components receive all data via props and pull copy exclusively from `useStrings()` (`src/content/strings.ts`) and styles exclusively from `useTheme()` (`src/theme/tokens.ts`).

```text
+---------------------------------------------------------------+
|               src/app/* (Expo Router Screens)                 |
|  (onboarding): language, intro-1, intro-2                     |
|  (tabs): home, search, categories, saved, more                |
|  search-results, category/[id]                                |
+-------------------------------+-------------------------------+
                                |
           +--------------------+--------------------+
           v                                         v
+---------------------+                   +---------------------+
| src/hooks/*         |                   | src/store/          |
| (React Query)       |                   | preferences.ts      |
+----------+----------+                   | (Zustand+AsyncStor) |
           |                              +---------------------+
           v
+---------------------------------------------------------------+
| src/services/index.ts (Switches mock vs api via env.dataSource)|
|   - ContentService interface  (src/services/contentService.ts)|
|   - SearchService interface   (src/services/searchService.ts) |
+---------------+-------------------------------+---------------+
                |                               |
                v (Stage 1)                     v (Stage 2+)
+-------------------------------+   +---------------------------+
| src/services/mock/*           |   | Api/Db/Search Providers   |
| (reads src/data/mock/*)       |   | (HTTPS REST, SQLite, etc) |
+-------------------------------+   +---------------------------+
```

---

## How to Plug In Future Capabilities (Without Rewriting Screens or Components)

### 1. Real Search Engine (Stage 2+)

1. Implement `SearchService` (`src/services/searchService.ts`):
   - `search(query, filters)` — query is already sanitized via `sanitizeQuery`.
   - `getRecentSearches()`
   - `getPopularSearches()`
2. Place your implementation in e.g. `src/services/api/apiSearchService.ts` (or a local full-text search index like SQLite FTS5 / MiniSearch).
3. Wire it in `src/services/index.ts` when `env.dataSource === 'api'`.

### 2. JSON Backend / REST API

1. Set `EXPO_PUBLIC_DATA_SOURCE=api` and `EXPO_PUBLIC_API_BASE_URL=https://api.example.lk` in `.env` (validated in `src/config/env.ts` — HTTPS only).
2. Implement `ContentService` (`src/services/contentService.ts`: `getCategories`, `getHomeCategories`, `getCategoryById`, `getCategoryServices`, `getLifeEvents`, `getEmergencyNumbers`) and `SearchService`.
3. Return them from `resolveContentService()` and `resolveSearchService()` in `src/services/index.ts`.
4. React Query hooks (`src/hooks/*`) and all screens continue working with zero edits.

### 3. Local Database (Offline Caching / SQLite / WatermelonDB)

1. Implement `ContentService` and `SearchService` backed by `expo-sqlite` or local JSON/DB storage.
2. Optionally combine with React Query persistence or a repository layer inside `src/services/db/` while preserving the `ContentService` / `SearchService` return types (`src/domain/types.ts`).

### 4. Multilingual Support (Sinhala & Tamil)

1. `usePreferencesStore` (`src/store/preferences.ts`) already persists `selectedLanguage: 'en' | 'si' | 'ta'`.
2. Add `stringsSi` and `stringsTa` dictionaries matching the `AppStrings` shape in `src/content/strings.ts`.
3. Update `src/content/useStrings.ts` to read `selectedLanguage` from `usePreferencesStore` and return the matching dictionary.
4. `src/theme/tokens.ts` already includes `Yaldevi` (`sinhalaHeading` / `sinhalaBody`) and `Noto Sans Tamil` (`tamilHeading` / `tamilBody`) with ~1.71x line height.

---

## Security Checklist

### Implemented in Stage 1

- **No secrets in code or bundle:** Only non-secret `EXPO_PUBLIC_*` env vars validated in `src/config/env.ts`; `.env` is excluded in `.gitignore` and `.env.example` provides safe templates.
- **Zero runtime permissions:** `app.json` declares `permissions: []` and blocks `RECORD_AUDIO`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `CAMERA`, and external storage permissions. Mic icon is UI-only (`noopAction`).
- **Transport & Android backup hardening:** `android.allowBackup = false` in `app.json`; `usesCleartextTraffic = false` configured via `expo-build-properties`; `env.ts` rejects non-HTTPS URLs and embedded credentials.
- **Input sanitization:** All search inputs pass through `sanitizeQuery` (`src/utils/sanitizeQuery.ts`), stripping control/HTML characters and clamping to 100 characters. No raw string-concatenated URLs or `eval`.
- **Safe external URL handling:** `safeOpenUrl` (`src/utils/safeOpenUrl.ts`) allows only `https:` URLs on allowlisted Sri Lankan official government domains (`gov.lk`, `immigration.gov.lk`, `rgd.gov.lk`, `drp.gov.lk`).
- **Route parameter validation:** `category/[id].tsx` and `search-results.tsx` validate incoming params against known category IDs (`KNOWN_CATEGORY_IDS`) and allowed service types.
- **Safe persistence:** `AsyncStorage` persists only non-sensitive UI flags (`selectedLanguage`, `hasCompletedOnboarding`).
- **Production error & log safety:** `babel.config.js` strips `console.*` calls in production builds; `ErrorBoundary` displays a generic error message without stack traces; ESLint enforces `no-console` and `eslint-plugin-security`.
- **Zero telemetry / third-party network calls:** Offline mock services only; no analytics SDKs.

### Planned for Stage 2+ (Backend & Production Release)

- **Token storage:** If user authentication or API tokens are introduced later, store credentials exclusively in `expo-secure-store` (never `AsyncStorage`).
- **Certificate / TLS pinning:** Pin official API leaf/intermediate certificates on native builds before connecting to production endpoints.
- **API authentication & authorization:** Use short-lived scoped tokens / OAuth2 PKCE with server-side authorization checks.
- **Backend rate limiting & abuse protection:** Enforce per-IP/per-token rate limiting on search and feedback endpoints.
- **Server-side input validation & sanitization:** Re-validate query strings, filter enums, pagination bounds, and feedback payloads on the backend.


```
taprofind/
├── .env.example
├── .eslintrc.js (or eslint.config.js)
├── .gitignore
├── .prettierrc
├── app.json
├── babel.config.js
├── jest.config.js
├── package.json
├── package-lock.json
├── tsconfig.json
├── README.md
└── src/
    ├── app/
    │   ├── _layout.tsx                # Root layout (fonts, QueryClientProvider, ErrorBoundary, StatusBar)
    │   ├── index.tsx                  # Entry redirect (onboarding vs (tabs))
    │   ├── (onboarding)/
    │   │   ├── _layout.tsx
    │   │   ├── language.tsx           # Page 1
    │   │   ├── intro-1.tsx            # Page 2
    │   │   └── intro-2.tsx            # Page 4
    │   ├── (tabs)/
    │   │   ├── _layout.tsx            # Custom bottom TabBar
    │   │   ├── index.tsx              # Page 5 - Home
    │   │   ├── search.tsx             # Page 6 - Search (empty state)
    │   │   ├── categories.tsx         # Page 8 - All 24 Service Categories
    │   │   ├── saved.tsx              # Saved tab shell (header only, TODO(design))
    │   │   └── more.tsx               # Page 10 - More
    │   ├── search-results.tsx         # Page 7 - Search results (with shared TabBar)
    │   └── category/
    │       └── [id].tsx               # Page 9 - Category detail (with validated id + shared TabBar)
    ├── components/
    │   ├── ErrorBoundary.tsx          # Global error boundary (generic message, no stack trace)
    │   ├── ui/
    │   │   ├── Badge.tsx
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   ├── Chip.tsx
    │   │   ├── EmergencyTile.tsx
    │   │   ├── GradientHeader.tsx
    │   │   ├── Icon.tsx               # Single wrapper over lucide-react-native (24x24, strokeWidth 1.8)
    │   │   ├── ListRow.tsx
    │   │   ├── PaginationDots.tsx
    │   │   ├── SearchBar.tsx
    │   │   ├── SectionHeader.tsx
    │   │   ├── SegmentedControl.tsx
    │   │   ├── SourceChip.tsx
    │   │   ├── StepList.tsx
    │   │   └── TabBar.tsx
    │   └── features/
    │       ├── CategoryGrid.tsx
    │       ├── CategoryTile.tsx
    │       ├── EmergencyRow.tsx
    │       ├── RecentSearchRow.tsx
    │       └── ResultCard.tsx
    ├── config/
    │   └── env.ts                     # Validated EXPO_PUBLIC_* non-secret config
    ├── content/
    │   ├── strings.ts                 # All UI copy in English (+ fixed Sinhala/Tamil labels shown in screens)
    │   └── useStrings.ts              # Hook wrapper ready for future i18n
    ├── data/
    │   └── mock/
    │       ├── categories.ts
    │       ├── emergency.ts
    │       ├── lifeEvents.ts
    │       ├── search.ts
    │       └── services.ts
    ├── domain/
    │   └── types.ts
    ├── hooks/
    │   ├── useCategories.ts
    │   ├── useCategoryServices.ts
    │   ├── useEmergencyNumbers.ts
    │   ├── useLifeEvents.ts
    │   └── useSearch.ts
    ├── services/
    │   ├── contentService.ts          # Interface
    │   ├── searchService.ts           # Interface
    │   ├── index.ts                   # Env-switched mock/api entry point
    │   └── mock/
    │       ├── mockContentService.ts
    │       └── mockSearchService.ts
    ├── store/
    │   └── preferences.ts             # Zustand + AsyncStorage (selectedLanguage, hasCompletedOnboarding)
    ├── theme/
    │   ├── tokens.ts                  # Light, Dark, High-Contrast colors (sampled from board), spacing, radius, typography
    │   └── useTheme.ts
    └── utils/
        ├── noopAction.ts              # Centralized TODO handler for unimplemented destinations
        ├── safeOpenUrl.ts             # https + domain allowlist validator
        └── sanitizeQuery.ts           # Length-limited query sanitizer

```
