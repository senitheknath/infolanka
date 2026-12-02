# Taprofind — Sri Lanka Government Information Center Admin Dashboard (CMS)

A local, file-backed editorial studio for creating and verifying multilingual (**English** `en-LK`, **සිංහල** `si-LK`, **தமிழ்** `ta-LK`) citizen guides without touching raw JSON. Guides are information-only (`jurisdiction: "LK"`, `schema_version: "1.0.0"`) and saved directly as validated, pretty-printed UTF-8 JSON files inside `../data`.

---

## Tech Stack

- **Frontend**: React 19.1, Vite, TypeScript (strict mode), Tailwind CSS v4, TipTap (rich text editor), dnd-kit (drag-and-drop block reordering), `react-hook-form`, Zod, `lucide-react`, `react-router-dom`.
- **Backend**: Node.js, Express 5 (TypeScript), Multer 2 (in-memory image upload validation), `ulid`, Zod. No external database—files inside `../data` are the source of truth.
- **Testing & Quality**: Vitest (`node` environment) + Supertest, ESLint (`typescript-eslint`, `react-hooks`, `react-refresh`), Prettier, `concurrently`, `tsx`.

---

## Quick Start

From the `admin dashboard` directory:

```bash
npm install && npm run dev
```

This starts both servers concurrently:
- **Frontend (React + Vite)**: `http://localhost:5173` (proxies `/api` and `/media` to `http://localhost:3001`)
- **Backend API (Express)**: `http://localhost:3001`

On first run, `storage.ensureInitialized()` creates any missing subfolders inside `../data` (`guides/`, `contacts/`, `agencies/`, `documents/`, `sources/`, `media/`, `_versions/`, `_trash/`) and builds `../data/index.json` from the guides on disk (no sample records are automatically seeded).

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | Port for the Express API server (`server/src/index.ts`) |
| `TAPROFIND_DATA_DIR` | `../data` | Override directory path for flat-file JSON and media storage (`server/src/paths.ts`) |

### NPM Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Express API (`3001`) and Vite dev server (`5173`) concurrently |
| `npm run dev:server` | Run the Express API alone with `tsx watch` |
| `npm run dev:client` | Run the Vite frontend dev server alone |
| `npm run build` | Build server (`server/tsconfig.json`) and client (`vite build`) to `dist/` |
| `npm run build:server` | Compile TypeScript backend to `dist/server/` |
| `npm run build:client` | Bundle frontend to `dist/client/` |
| `npm test` | Run Vitest unit and Supertest API integration tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Run ESLint across `shared`, `server`, and `client` |
| `npm run format` | Format codebase with Prettier |
| `npm run format:check` | Check formatting without writing changes |

---

## Architecture & Folder Structure

```text
taprofind/
├── admin dashboard/
│   ├── eslint.config.mjs             # ESLint flat config (no-explicit-any, react-hooks, react-refresh)
│   ├── package.json                  # Workspace scripts & dependencies
│   ├── tsconfig.base.json            # Strict TypeScript config & @shared/* alias
│   ├── vitest.config.ts              # Vitest config (shared/server/client *.test.ts)
│   ├── client/
│   │   ├── index.html                # Loads Inter, Noto Sans Sinhala & Noto Sans Tamil fonts
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts            # Dev proxy (/api, /media -> :3001) & dist/client build
│   │   └── src/
│   │       ├── App.tsx               # AppProvider, SidebarLayout shell & page routes
│   │       ├── main.tsx              # React DOM entry point
│   │       ├── api/
│   │       │   └── client.ts         # Typed REST client (same-origin session cookie, 401 expiry callback, error parsing)
│   │       ├── components/
│   │       │   ├── citizen/          # CitizenGuideView & responsive Phone/Tablet/Desktop preview pane
│   │       │   ├── common/           # BrandLogo, UiPrimitives & UsageBadgeButton modal
│   │       │   ├── editor/           # RichTextField (TipTap), SearchOrCreatePicker, ValidationChecklistPanel, VersionHistoryModal
│   │       │   │   └── blocks/       # BlockRegistry, SortableBlockWrapper & 7 block editors
│   │       │   ├── guides/           # NewGuideModal (template-driven creation)
│   │       │   └── layout/           # SidebarLayout & Ctrl+K GlobalSearchModal
│   │       ├── contexts/             # AppContext & appContextStore (session actor identity, Light/Dark theme, UI language, search & toasts)
│   │       ├── features/auth/        # AuthContext, AuthGate, LoginPage & 3-stage login UI components
│   │       ├── i18n/                 # Interface localization strings (translations.ts)
│   │       ├── pages/                # All 11 application pages (see Pages section below)
│   │       ├── styles/theme.css      # Light & Dark WCAG AA tokens, Tailwind v4 @theme & focus rules
│   │       ├── utils/                # markdownCodec.ts (TipTap <-> Markdown) & MarkdownView.tsx
│   │       └── __tests__/            # authClient, markdownCodec & translations tests
│   ├── server/
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts              # HTTP server bootstrap & storage/credentials initialization
│   │       ├── app.ts                # Express 5 REST API, Multer media upload, Zod validation, error handler
│   │       ├── atomicFs.ts           # Temp+fsync+rename atomic writes, NFC normalization, path guard, _trash move
│   │       ├── paths.ts              # Safe project root & ../data path resolution
│   │       ├── storage.ts            # FileStorage CRUD, index.json generation, versioning, usage, reports, search
│   │       ├── auth/                 # credentials.ts, middleware.ts, rateLimit.ts, routes.ts & session.ts
│   │       └── __tests__/            # atomicFs.test.ts, auth.test.ts, api.test.ts & testHelpers.ts
│   └── shared/
│       └── src/
│           ├── index.ts              # Barrel exports for shared utilities & schemas
│           ├── blocks.ts             # BLOCK_TYPES registry & step resequencing helpers
│           ├── fuzzy.ts              # Typo-tolerant multilingual (EN/SI/TA) Levenshtein search scorer
│           ├── ids.ts                # Prefixed ULID generator, slugify, deep Unicode NFC normalization, safety checks
│           ├── parsers.ts            # Friendly LKR currency, ISO 8601 duration, SL phone & Markdown sanitizers
│           ├── templates.ts          # Apply / Renew / Replace / Install / Pay / Blank templates
│           ├── validation.ts         # "Ready to publish" checklist (validateGuideReadiness)
│           ├── schemas/              # Zod schemas for entities (entities.ts) & guides (guide.ts)
│           └── __tests__/            # parsers.test.ts, fuzzy.test.ts & schema.test.ts
└── data/                             # Flat-file storage (auto-created on first run; ignored in git)
    ├── guides/                       # One validated JSON file per guide: <slug>.json
    ├── contacts/                     # Reusable contacts: ct_<ulid>.json
    ├── agencies/                     # Government agencies: ag_<ulid>.json
    ├── documents/                    # Reusable required documents: doc_<ulid>.json
    ├── sources/                      # Official source citations: src_<ulid>.json
    ├── media/                        # Uploaded PNG/JPG/WebP assets
    ├── _versions/                    # Saved snapshots: <guide-id>/<version>.json
    ├── _trash/                       # Timestamped archives from non-permanent deletes
    ├── _activity.json                # Recent upload/edit/workflow activity log (max 500 entries)
    └── index.json                    # Auto-generated lightweight index of all guides
```

---

## Dashboard Pages & Features

The left sidebar (`SidebarLayout.tsx`) and router (`App.tsx`) expose 11 pages under `client/src/pages/`:

1. **Dashboard (`DashboardPage.tsx`)**: Summary counts, quick actions, and content health / attention-needed breakdowns (`missing_translations`, `past_review_due`, `unverified_guides`, `stale_contacts`).
2. **Guides (`GuidesListPage.tsx`) & New Guide (`NewGuideModal.tsx`)**: Filterable list of guides with creation from `GUIDE_TEMPLATES` (`apply`, `renew`, `replace`, `install`, `pay`, or `blank`) and archive or permanent deletion.
3. **Guide Editor (`GuideEditorPage.tsx`)**: 2-pane split workspace:
   - **Left pane (Editor)**: Guide metadata, `SearchOrCreatePicker` controls for agencies/documents/contacts/sources, drag-and-drop modular block editor (`dnd-kit`), TipTap rich-text formatting (`RichTextField.tsx`), inline per-block review comments (`SortableBlockWrapper.tsx`), live readiness checklist (`ValidationChecklistPanel.tsx`), and snapshot restore (`VersionHistoryModal.tsx`).
   - **Right pane (`CitizenPreviewPane.tsx` & `CitizenGuideView.tsx`)**: Live preview updated on every edit with viewport presets (**Phone** `375px`, **Tablet** `680px`, **Desktop**), preview modes (`guide`, `search_card`, `home_preview`), `Edit mode / Citizen mode` toggle, and an interactive **EN | සිංහල | தமிழ்** switcher with `"EN fallback"` badges, expandable steps/FAQs, copyable contacts, `tel:`/`mailto:` links, and official links.
4. **Contacts (`ContactsPage.tsx`)**: Manage Sri Lankan phone hotlines/numbers (`isValidSriLankanPhone`), emails, offices, hours, and view usage counts (`UsageBadgeButton`).
5. **Agencies (`AgenciesPage.tsx`)**: Manage government ministries and departments (`ministry`, website URL, localized names).
6. **Documents (`DocumentsPage.tsx`)**: Manage reusable required documents and link them to prerequisite guides (`get_it_guide_id`).
7. **Sources (`SourcesPage.tsx`)**: Manage official citations (Acts, Gazettes, circulars, official webpages) with verification dates.
8. **Media (`MediaPage.tsx`)**: Upload PNG/JPEG/WebP images (up to 5 MB), inspect guide usage, and archive or permanently delete assets.
9. **Review Queue (`ReviewQueuePage.tsx`)**: View guides requiring review/verification and trigger `approve` or `publish` transitions.
10. **Reports (`ReportsPage.tsx`)**: Inspect and filter the recent editorial & upload activity log (`uploads_activity` stored in `data/_activity.json` by entity type: `guide`, `media`, `contact`, `agency`, `document`, `source`). Note that `GET /api/reports` also computes `past_review_due`, `missing_translations`, `stale_contacts`, `unverified_guides`, and `orphaned_items`, which are displayed on the Dashboard.
11. **Settings (`SettingsPage.tsx`)**: Switch between **Light** (`#3b5bfd` accent, `#f4f5f7` canvas, `#ffffff` surface) and **Dark** (`#4f6dff` accent, `#0b111e` canvas, `#111827` surface) themes (persisted in `localStorage`) and inspect your authenticated Officer Name & Role (assigned by the server session).

---

## Authentication & `login.json`

All dashboard routes, `/api/*` endpoints (except `GET /api/health`, `POST /api/auth/login`, and `GET /api/auth/me`), and static `/media` assets are protected by server-side session authentication (`server/src/auth/`):

- **Login flow**: `AuthProvider` checks `GET /api/auth/me` on load; `AuthGate` renders the standalone `LoginPage` (`client/src/features/auth/`) without mounting any dashboard or sidebar UI until signed in. Signing in via `POST /api/auth/login` sets an `HttpOnly`, `SameSite=Strict`, 8-hour session cookie (`taprofind_session`). Any `401` response on a protected call returns the user to the login screen with `"Session expired"`.
- **Abuse & credential protection**: Failed logins return the generic `"Incorrect username or password"` error (`401`) after constant-work `scrypt` verification (`crypto.scryptSync` + `crypto.timingSafeEqual`) and are rate-limited to `5` failed attempts per username + IP in `15` minutes (`429`). `data/login.json` is listed in `.gitignore` and blocked from all API, `/media`, search, and report routes.
- **How to change or add a password in `data/login.json`**:
  1. Open `data/login.json` (or `<TAPROFIND_DATA_DIR>/login.json`) in an editor.
  2. Set the account's `"password"` field to your new plain-text password and save the file.
  3. Restart the server (`npm run dev` / `npm run dev:server`). On startup, `CredentialStore.ensureInitialized()` detects any plain-text password, hashes it with a random salt via `crypto.scryptSync`, and atomically rewrites `login.json` (`scrypt:<salt>:<hash>`). Optional `"name"` and `"role"` fields are supported (`role` defaults to `"super_admin"` if omitted).

---

## REST API Overview

All endpoints are registered in `server/src/app.ts`:

- **Auth & Health**: `GET /api/health` (public), `POST /api/auth/login` (public), `GET /api/auth/me` (public, returns `401` if signed out), `POST /api/auth/logout` (authenticated)
- **Search & Reports**: `GET /api/search?q=`, `GET /api/reports` (authenticated)
- **Guides & Workflow**:
  - `GET /api/guides`, `POST /api/guides`, `GET /api/guides/:slug`, `PUT /api/guides/:slug`, `DELETE /api/guides/:slug` (supports `?permanent=true`)
  - `GET /api/guides/:id/usage`
  - `GET /api/guides/:id/versions`, `GET /api/guides/:id/versions/:version`, `POST /api/guides/:id/restore/:version`
  - `POST /api/guides/:id/approve`, `POST /api/guides/:id/publish`
- **Shared Collections** (`contacts`, `agencies`, `documents`, `sources`):
  - `GET /api/:collection`, `POST /api/:collection`, `PUT /api/:collection/:id`, `DELETE /api/:collection/:id` (supports `?permanent=true`)
- **Media**: `GET /api/media`, `POST /api/media`, `DELETE /api/media/:filename` (supports `?permanent=true`), plus static `/media` serving with `X-Content-Type-Options: nosniff`.

---

## Data Model & How to Add a New Block Type

- **Prefixed ULIDs (`shared/src/ids.ts`)**: `gd_` (guide), `st_` (step), `ct_` (contact), `ag_` (agency), `doc_` (document), `src_` (source), `cost_` (fee/cost), `cal_` (callout), `med_` (media), `faq_` (FAQ), `cmt_` (review comment), `act_` (activity entry).
- **Built-in Blocks (`shared/src/blocks.ts`)**: `step`, `document`, `fee`, `callout`, `contact`, `media`, `faq`, mapped via `BLOCK_COMPONENT_MAP` in `client/src/components/editor/blocks/BlockRegistry.tsx`.

To add a new block type:

1. **Update the shared schema** (`shared/src/schemas/guide.ts`):
   - Add the block kind identifier to `BlockKindSchema` and define any structured field on `GuideSchema` (with a safe `.default(...)` for backwards compatibility with existing JSON files).
2. **Register block metadata & operations** (`shared/src/blocks.ts` & `client/src/components/editor/blocks/BlockRegistry.tsx`):
   - Add metadata to `BLOCK_TYPES` in `shared/src/blocks.ts` and add insertion/deletion/duplication handling in `BlockRegistry.tsx`.
3. **Implement the block editor & preview**:
   - Create `client/src/components/editor/blocks/<Name>Block.tsx` implementing `BlockEditorProps` (`BlockSharedTypes.ts`), register it in `BLOCK_COMPONENT_MAP`, and render it inside `client/src/components/citizen/CitizenGuideView.tsx`.

---

## Safeguards, Validation & Shortcuts

- **Atomic writes & Unicode NFC (`server/src/atomicFs.ts`)**: Every JSON and media save writes to a temporary file, fsyncs, and atomically renames into place. Strings are deep-normalized to Unicode NFC (`normalizeNfcDeep`) so Sinhala and Tamil text stays readable and intact.
- **Path traversal protection (`resolveInsideRoot`)**: File operations validate identifiers (`isSafeIdentifier`), slugs (`isSafeSlug`), and resolved paths so writes and reads never escape `../data`.
- **Archive vs. Permanent Delete**: By default, `DELETE` moves unreferenced items into `data/_trash/` and returns `409 ITEM_IN_USE` if a shared entity or media asset is referenced by any guide. Passing `?permanent=true` unlinks references from guides/contacts/documents, removes the file (and guide `_versions/<id>` snapshots), and logs a `deleted` entry in `_activity.json`.
- **Optimistic edit conflict detection**: File writes verify `expected_revision` (SHA-256 hash) and reject stale saves with `409 EDIT_CONFLICT`. Changing the slug of a `published` guide is rejected with `400 SLUG_LOCKED`.
- **Separation of duties**: The server resolves the acting officer's name and role strictly from the authenticated session (ignoring any client headers). Reviewers/admins cannot approve guides they authored (`403`), while `super_admin` is permitted to bypass the self-approval block.
- **Media & Markdown hardening**: Uploads via `POST /api/media` are capped at `5 MB` and verified against PNG, JPEG, and WebP magic bytes (`INVALID_IMAGE_CONTENT`). `sanitizeMarkdown` and `isSafeUrl` strip raw HTML tags and unsafe URL schemes (such as `javascript:`) across TipTap serialization (`markdownCodec.ts`) and `MarkdownView.tsx`.
- **Activity coalescing**: `data/_activity.json` retains up to `500` entries and coalesces repeated `updated` events on the same entity/actor within 60 seconds.
- **Keyboard shortcuts**: `Ctrl+S` saves the active guide in `GuideEditorPage`; `Ctrl+K` opens `GlobalSearchModal` across all guides and collections using typo-tolerant multilingual fuzzy search (`shared/src/fuzzy.ts`).

---

## Testing

Tests are configured in `vitest.config.ts` and run via `npm test`:

- `shared/src/__tests__/parsers.test.ts` — Friendly LKR currency normalization, ISO 8601 duration parsing/formatting, Sri Lankan phone validation, and Markdown sanitization.
- `shared/src/__tests__/fuzzy.test.ts` — Typo-tolerant Latin matching, phone normalization, and Sinhala/Tamil Unicode fuzzy matching.
- `shared/src/__tests__/schema.test.ts` — Zod validation tests for guides, contacts, agencies, documents, and sources.
- `server/src/__tests__/atomicFs.test.ts` — Pretty UTF-8 NFC Sinhala/Tamil writes, path traversal rejection, and timestamped `_trash` archival.
- `server/src/__tests__/auth.test.ts` — Scrypt auto-upgrade on startup and hand-edit, generic failure messages, JSON Content-Type enforcement, 5-attempt/15-min rate limiting, 8-hour session expiry & logout, `401` protection across all `/api/*` & `/media` routes, session-only actor enforcement, and `login.json` traversal/endpoint protection.
- `server/src/__tests__/api.test.ts` — End-to-end Supertest API + `FileStorage` tests (authenticated via session cookies) covering empty-store initialization, `ITEM_IN_USE` guards, anti-self-approval and `super_admin` bypass, `SLUG_LOCKED`, `EDIT_CONFLICT`, Sinhala search, reports generation, magic-byte PNG upload validation, and `?permanent=true` deletion/unlinking.
- `client/src/__tests__/authClient.test.ts` — Client `401` unauthorized callback triggering and `429` retry metadata parsing.
- `client/src/__tests__/markdownCodec.test.ts` — TipTap HTML/JSON ↔ Markdown conversion and sanitization tests.
- `client/src/__tests__/translations.test.ts` — EN/SI/TA key parity, copy rules, and standard date/time formatting tests.
