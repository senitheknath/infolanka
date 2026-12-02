# TaproFind — Sri Lanka Government Information Center

> An information-only, multilingual (**English**, **සිංහල**, **தமிழ்**) citizen service guide platform and file-backed Editorial Admin CMS.

**TaproFind** helps government content officers author, verify, review, and publish step-by-step citizen guides (e.g., *"How to replace a lost National Identity Card"*, *"How to get a TIN"*) **without editing raw JSON**. Every saved guide and shared record is validated with Zod and persisted atomically as pretty-printed UTF-8 JSON inside [`/data`](./data) — ready to be consumed directly by a citizen-facing web or mobile app.

> **Important:** TaproFind is strictly **information-only**. It never processes government applications, collects citizen submissions, or replaces official agency portals.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Repository Architecture](#repository-architecture)
- [Data Storage & Schemas](#data-storage--schemas)
- [Design System & Theme Tokens](#design-system--theme-tokens)
- [CMS Features & Editorial Workflow](#cms-features--editorial-workflow)
- [Reusing `CitizenGuideView` in the Citizen App](#reusing-citizenguideview-in-the-citizen-app)
- [Backend REST API Reference](#backend-rest-api-reference)
- [Developer Extension Guides](#developer-extension-guides)
- [Testing, Linting & Quality Checks](#testing-linting--quality-checks)

---

## Quick Start

### Prerequisites

- **Node.js** `>= 20` (tested on `v26.13.0`) and **npm** `>= 10`

### Run Everything in One Command

```bash
cd "admin dashboard"
npm install && npm run dev
```

This runs both processes concurrently via `concurrently`:

| Service | URL | Notes |
| --- | --- | --- |
| **Admin Dashboard (React + Vite)** | `http://localhost:5173` | Proxies `/api` and `/media` to port `3001` |
| **API & File Server (Express)** | `http://localhost:3001` | Auto-initializes `../data` and seeds sample records on first run |

### Available Scripts (run inside `admin dashboard/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express API (`3001`) and Vite dev server (`5173`) together |
| `npm run dev:server` | Start only the backend API with `tsx watch` |
| `npm run dev:client` | Start only the frontend Vite server |
| `npm run build` | Typecheck server & client (`tsc`) and build production bundles to `dist/` |
| `npm test` | Run all Vitest unit and Supertest API integration tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Run ESLint across `shared`, `server`, and `client` (`no-explicit-any` enforced) |
| `npm run format` | Format all TypeScript, TSX, and CSS files with Prettier |
| `npm run format:check` | Verify formatting without modifying files |

---

## Repository Architecture

```text
infolanka/
├── README.md                        # You are here
├── admin dashboard/                 # Fullstack CMS (React + Express + Shared Zod)
│   ├── package.json                 # Unified scripts & dependencies
│   ├── tsconfig.base.json           # Strict TS config + @shared/* path alias
│   ├── vitest.config.ts             # Test runner config
│   ├── eslint.config.mjs            # ESLint 9 flat config
│   ├── client/                      # React 19 + Vite + Tailwind CSS v4 frontend
│   │   ├── index.html               # Loads Plus Jakarta Sans, Noto Sans, Yaldevi, Noto Sans Sinhala & Tamil
│   │   ├── vite.config.ts           # Vite config with /api & /media proxy to :3001
│   │   └── src/
│   │       ├── api/client.ts        # Typed fetch wrapper + X-Actor-* headers + ApiError parser
│   │       ├── components/
│   │       │   ├── citizen/         # Reusable CitizenGuideView + Phone/Tablet/Desktop preview frame
│   │       │   ├── common/          # BrandLogo, Button, Badge, Modal, SideDrawer, UsageModalButton
│   │       │   ├── editor/          # RichTextField (TipTap), SearchOrCreatePicker, ValidationChecklistPanel, VersionHistoryModal
│   │       │   │   └── blocks/      # Step, Document, Fee, Callout, Contact, Media, FAQ + BlockRegistry
│   │       │   ├── guides/          # NewGuideModal (5 phase templates + blank)
│   │       │   └── layout/          # SidebarLayout & Ctrl+K GlobalSearchModal
│   │       ├── contexts/            # AppProvider + Role Simulator + Theme Mode (L/D/HC) + Undo Toasts
│   │       ├── pages/               # Dashboard, Guides, GuideEditor, Contacts, Agencies, Documents, Sources, Media, ReviewQueue, Reports, Settings
│   │       ├── styles/theme.css     # Calibrated CSS variables & Tailwind @theme tokens
│   │       └── utils/               # Safe Markdown <-> TipTap codec & MarkdownView renderer
│   ├── server/                      # Node.js + Express 5 + TypeScript backend (no DB)
│   │   └── src/
│   │       ├── index.ts             # Server entry point (port 3001)
│   │       ├── app.ts               # Express routes, Multer upload, Zod & conflict error handling
│   │       ├── atomicFs.ts          # Temp-write + fsync + rename, NFC normalizer, path-traversal guard, _trash archival
│   │       ├── paths.ts             # Resolves ../data safely regardless of cwd or dist/ depth
│   │       ├── seed.ts              # First-run [SAMPLE] seed dataset
│   │       └── storage.ts           # FileStorage CRUD, index.json builder, versioning, usage & reports
│   └── shared/                      # Shared between frontend, backend, and tests
│       └── src/
│           ├── ids.ts               # Lowercase prefixed ULIDs, slugify, normalizeNfcDeep
│           ├── parsers.ts           # Friendly LKR currency, ISO 8601 duration, SL phone & Markdown sanitizers
│           ├── fuzzy.ts             # Typo-tolerant Unicode search (EN / SI / TA + phone digits)
│           ├── blocks.ts            # Block metadata registry & step resequencing helpers
│           ├── templates.ts         # Apply / Renew / Replace / Install / Pay templates
│           ├── validation.ts        # "Ready to publish" ruleset
│           └── schemas/             # GuideSchema, ContactSchema, AgencySchema, DocumentSchema, SourceSchema
└── data/                            # File-based storage (auto-created on first run)
    ├── guides/                      # One JSON file per guide: <slug>.json
    ├── contacts/                    # One JSON file per contact: ct_<ulid>.json
    ├── agencies/                    # One JSON file per agency: ag_<ulid>.json
    ├── documents/                   # One JSON file per reusable document: doc_<ulid>.json
    ├── sources/                     # One JSON file per source reference: src_<ulid>.json
    ├── media/                       # Uploaded PNG/JPG/WebP assets (max 5 MB)
    ├── _versions/                   # Published snapshots: <guide-id>/<version>.json
    ├── _trash/                      # Soft-archived items with timestamps (never hard-deleted)
    └── index.json                   # Auto-generated lightweight guide index
```

---

## Data Storage & Schemas

### File Storage Guarantees

1. **No Database Required**: Everything lives as readable JSON in `/data`, resolved as `../data` relative to `admin dashboard/`. You can override this in tests via `INFOLANKA_DATA_DIR`.
2. **Atomic Writes (`server/src/atomicFs.ts`)**: Writes serialize pretty JSON (`2`-space indent, trailing newline, UTF-8) to a hidden temp file in the target folder, `fsync()`, and atomically `rename()` (with Windows OneDrive `EPERM`/`EBUSY` retry backoff).
3. **Real Sinhala & Tamil UTF-8 (NFC)**: All strings pass through `normalizeNfcDeep()` so Sinhala (`\u0D80–\u0DFF`) and Tamil (`\u0B80–\u0BFF`) are stored as unescaped NFC Unicode characters.
4. **Path Traversal Protection**: All IDs and slugs are validated against `[a-z0-9_-]` (`[a-z0-9-]+` for slugs), and `resolveInsideRoot()` verifies every resolved path stays strictly inside `/data`.
5. **No Hard Deletes**: Deleting a guide or unused record moves it to `/data/_trash/<collection>--<name>--<timestamp>.<ext>`. Shared entities referenced by one or more guides return `409 ITEM_IN_USE` and can only be archived (`status: "archived"`).
6. **Edit Conflict Detection**: `GET /api/guides/:slug` returns a SHA-256 `revision` hash (`ETag`). `PUT` checks `expected_revision` (or `If-Match`) and returns `409 EDIT_CONFLICT` with the disk copy if someone else modified the file.

### Prefixed Stable ULIDs (`shared/src/ids.ts`)

IDs are generated once on creation using lowercase ULIDs so they match `[a-z0-9_-]`:

| Entity | Prefix | Example |
| --- | --- | --- |
| Guide | `gd_` | `gd_01m8tj5f7jy8w847wp3gnsrvq6` |
| Step | `st_` | `st_01m8tj5f7j4maep4weebd24r76` |
| Contact | `ct_` | `ct_01m8tj5f7j2ctnn674kq52k27r` |
| Agency | `ag_` | `ag_01m8tj5f7gt79egped7cz5qmxz` |
| Required Document | `doc_` | `doc_01m8tj5f7j4cz67xt16wvfycbg` |
| Official Source | `src_` | `src_01m8tj5f7jbjpb7w752g7kc1kc` |
| Cost / Fee | `cost_` | `cost_01m8tj5f7kb10z1gj6g0e220p3` |
| Callout Block | `cal_` | `cal_01m8tj5f7kze0gk0mh4e3x7wpp` |
| Media Block | `med_` | `med_01m8tj...` |
| FAQ Block | `faq_` | `faq_01m8tj5f7k5f0qf3755mxs68h6` |

### Machine Formats vs. Friendly Officer Inputs

Officers type natural values; the UI converts and stores canonical formats validated by Zod:

- **Currency (`parseFriendlyAmount`)**: `"1,000"`, `"Rs. 2,500.5"`, or `"Free"` -> `{ "amount": "1000.00", "currency": "LKR" }`
- **Durations (`parseDurationRange` / `parseDurationSingle`)**: `"3 to 14 days"` -> `{ "min": "P3D", "max": "P14D" }`, `"10 years"` -> `{ "duration": "P10Y" }`
- **Sri Lankan Phones (`isValidSriLankanPhone`)**: Validates `+94 XX XXX XXXX`, `0XX XXX XXXX`, and 3–4 digit official short codes starting with `1` (e.g., `1919`).
- **Rich Text (`sanitizeMarkdown`)**: TipTap allows **only** bold, italic, bullet lists, numbered lists, safe `http(s)/mailto/tel` links, and info/warning callouts (`> [!INFO]`, `> [!WARNING]`). Raw HTML and `javascript:` links are stripped on save.

### Seed Data Note

When `/data` is completely empty on first startup, `server/src/seed.ts` creates **1 sample guide** (`replace-lost-national-id.json`), **2 agencies**, **3 contacts**, **3 documents**, and **1 source**. All seeded entries are explicitly labeled `[SAMPLE]` / `example.org` with placeholder phone numbers (`+94 11 000 0101`) so test data is never mistaken for verified government policy.

---

## Design System & Theme Tokens

All UI components read CSS variables defined in [`admin dashboard/client/src/styles/theme.css`](./admin%20dashboard/client/src/styles/theme.css), calibrated for **WCAG AA** (`>= 4.5:1` contrast) across **Light (default)**, **Dark**, and **High Contrast (HC)** modes:

| Token | Light (Default) | Dark | High Contrast | Usage |
| --- | --- | --- | --- | --- |
| `--color-bg-canvas` | `#f4f7fc` | `#0c131f` | `#ffffff` | App & preview canvas |
| `--color-bg-surface` | `#ffffff` | `#121e37` | `#ffffff` | Cards, panels, inputs |
| `--color-bg-surface-subtle` | `#eff6ff` | `#1a2842` | `#ebeff8` | Subtle chips & highlights |
| `--color-bg-header-top` / `bottom` | `#0095f6` → `#0068c4` | `#0045a1` → `#0b1222` | `#0046aa` → `#03449b` | Hero & sidebar brand gradient |
| `--color-action-primary` | `#005fb8` | `#0394f4` | `#01429f` | Buttons, active tabs, focus |
| `--color-text-primary` | `#10182f` | `#f4f7fc` | `#000000` | Headings & primary copy |
| `--color-text-secondary` | `#45566a` | `#cbd5e1` | `#10182f` | Subtitles & helper labels |
| `--color-semantic-success` | `#117a37` | `#66ebb6` | `#117a37` | Verified & published states |
| `--color-semantic-warning` | `#b45309` | `#ffb876` | `#7f2f0a` | Missing locales & cautions |
| `--color-semantic-danger` | `#c81e1e` | `#ffa1ae` | `#c81e1e` | Publish blockers & errors |

- **Typography**: `Plus Jakarta Sans` + `Noto Sans` (Latin), `Yaldevi` + `Noto Sans Sinhala` (Sinhala with `1.71` line-height), `Noto Sans Tamil` (Tamil with `1.71` line-height).
- **Radii & A11y**: `8px` (`sm`), `12px` (`md`), `16px` (`lg`), `24px` (`xl`), `48px` min tap target (`--size-tap-min`).

---

## CMS Features & Editorial Workflow

### Guide Editor (2-Pane Split View)

- **Left Pane (Editor)**:
  - **Live Validation Checklist**: Blocks publishing until title, summary, service name, slug, agency, official source, >= 1 step, safe URLs, SL phone formats, and non-decorative media alt text pass.
  - **Language Tabs (`EN | සිංහල | தமிழ்`)**: Per-locale status (`published`, `in_review`, `draft`, `missing`).
  - **Drag-and-Drop Block Editor (`dnd-kit`)**: Supports `Step`, `Required Document`, `Fee / Cost`, `Warning / Tip Callout`, `Contact`, `Media`, and `Question / FAQ`. Reordering automatically updates `step.order` (`1..N`) while preserving `st_<ulid>`. Includes duplicate, delete with **Undo**, and per-block review comments.
  - **Search-or-Create Pickers**: Typo-tolerant EN/SI/TA search across contacts, agencies, documents, sources, and related guides, with duplicate detection (*"Did you mean..."*), `"Used in N guides"` counts, and inline side drawers that save directly to `/data` without leaving the editor.
  - **Draft Autosave & `Ctrl+S`**: Drafts autosave ~2.8s after edits; published guides require explicit Save so every published save archives a snapshot to `_versions/`.
- **Right Pane (Live Citizen Preview)**:
  - Updates instantly on every keystroke from unsaved state.
  - Switch **Phone / Tablet / Desktop** frames, **EN / සිංහල / தமிழ்** (with `EN fallback` pills when a locale is missing), **Guide Page / Search Result Card / Home Category** views, and **Edit Mode** (click jumps to editor block) vs. **Citizen Mode** (interactive checklist, step progress bar, FAQ accordion, `tel:`/`mailto:`/copy actions).

### Editorial Workflow & Separation of Duties

`draft` → `in_review` → `approved` → `published`

- The officer who authored a guide (`lifecycle.created_by`) **cannot approve their own guide** (enforced on both UI and Express API `403 SELF_APPROVAL_FORBIDDEN`).
- Use **Settings → Officer Role Simulator** (`Author`, `Reviewer`, `Publisher`, `Admin`) to test role transitions.
- Publishing requires `publisher` or `admin` role and zero validation errors. Every publish or post-publish save writes `/data/_versions/<guide-id>/<version>.json`, accessible in **History** with side-by-side comparison and one-click restore.

### Keyboard Shortcuts

- `Ctrl+S` (or `Cmd+S`): Save active guide immediately
- `Ctrl+K` (or `Cmd+K`): Open Global Search across all guides, contacts, agencies, documents, and sources

---

## Reusing `CitizenGuideView` in the Citizen App

[`CitizenGuideView.tsx`](./admin%20dashboard/client/src/components/citizen/CitizenGuideView.tsx) has **zero editor dependencies** (no TipTap, no `dnd-kit`, no `react-hook-form`). To embed it in a separate Citizen Web App:

1. Copy `shared/src/` (schemas, parsers, formatters), `client/src/styles/theme.css`, `client/src/utils/markdownCodec.ts`, `client/src/utils/MarkdownView.tsx`, `client/src/components/common/BrandLogo.tsx`, and `client/src/components/citizen/CitizenGuideView.tsx`.
2. Pass `interactionMode="citizen"` and the fetched guide + lookup arrays (`contacts`, `agencies`, `documents`, `sources`, `relatedGuides`).

---

## Backend REST API Reference

Base URL in dev: `http://localhost:3001` (or `/api` via Vite proxy on `:5173`).

| Method & Path | Purpose |
| --- | --- |
| `GET /api/health` | Storage status, `dataRoot` path, and collection counts |
| `GET /api/guides` | Returns `index.json` (`?full=true` includes full guide documents) |
| `POST /api/guides` | Create a new guide (Zod validated) |
| `GET /api/guides/:slug` | Load guide + `revision` hash + `has_published` + `versions` list |
| `PUT /api/guides/:slug` | Update guide (checks `expected_revision`, locks `slug`/`id` once published) |
| `DELETE /api/guides/:slug` | Archive guide into `/data/_trash/` and rebuild `index.json` |
| `POST /api/guides/:id/approve` | Approve guide (`reviewer`/`publisher`/`admin`, rejects author self-approval) |
| `POST /api/guides/:id/publish` | Validate readiness, set `published`, snapshot `_versions/`, update `index.json` |
| `GET /api/guides/:id/versions` | List archived versions for a guide |
| `GET /api/guides/:id/versions/:version` | Fetch specific version snapshot JSON |
| `POST /api/guides/:id/restore/:version` | Restore snapshot as a new draft version |
| `GET /api/guides/:id/usage` | List guides referencing any `gd_`, `ct_`, `ag_`, `doc_`, or `src_` ID |
| `GET/POST /api/{contacts,agencies,documents,sources}` | List (with `used_in_count`) or create shared items |
| `GET/PUT/DELETE /api/{contacts,agencies,documents,sources}/:id` | Read, update, or trash (`409` if in use) |
| `GET /api/search?q=` | Fuzzy multilingual search across all collections |
| `GET /api/media` | List images in `/data/media/` with usage counts |
| `POST /api/media` | Multipart upload (`file`, max 5 MB, PNG/JPG/WebP magic-byte verified) |
| `DELETE /api/media/:filename` | Archive unused image to `_trash/` |
| `GET /api/reports` | Past-due guides, missing translations, stale contacts (>180d), unverified confidence, and orphaned records |

---

## Developer Extension Guides

### Adding a New Block Type

The block editor uses a central registry so adding a new block stays clean:

1. **Schema (`admin dashboard/shared/src/schemas/guide.ts`)**: Add the new block name to `BlockKindSchema` and add any optional field on `GuideSchema` with `.default(...)` so existing JSON files stay valid.
2. **Block Metadata & Operations (`shared/src/blocks.ts` & `client/src/components/editor/blocks/BlockRegistry.tsx`)**: Add metadata to `BLOCK_TYPES` and add creation/deletion branches in `addBlockToGuide` / `deleteBlockFromGuide`.
3. **Component (`client/src/components/editor/blocks/<Name>Block.tsx`)**: Create one component accepting `BlockEditorProps`, register it in `BLOCK_COMPONENT_MAP`, and render it in `CitizenGuideView.tsx`.

### Replacing the v1 Role Simulator with Real Authentication

Currently, the client attaches `X-Actor-Name` and `X-Actor-Role` headers (managed in `client/src/contexts/AppContext.tsx` and `client/src/api/client.ts`), and the server reads them in `readActor()` inside `server/src/app.ts`.

To integrate real SSO/OIDC/JWT authentication later:
1. Add auth middleware in `server/src/app.ts` that verifies the session/JWT and attaches `{ actorName, actorRole }` from verified claims instead of reading request headers.
2. Replace `PRESET_ACTORS` in `client/src/contexts/appContextStore.ts` and `SettingsPage.tsx` with your login session provider.

---

## Testing, Linting & Quality Checks

Run all checks inside `admin dashboard/`:

```bash
npm run format:check
npm run lint
npm test
npm run build
```

Existing test suites cover:
- `shared/src/__tests__/parsers.test.ts` — LKR amounts, ISO 8601 durations, SL phone validation, Markdown XSS sanitization
- `shared/src/__tests__/schema.test.ts` — Guide schema backwards compatibility & publish readiness checks
- `shared/src/__tests__/fuzzy.test.ts` — Latin typo tolerance, phone matching, Sinhala & Tamil search
- `server/src/__tests__/atomicFs.test.ts` — Atomic writes, UTF-8 NFC Sinhala/Tamil preservation, path traversal blocking, `_trash` archival
- `server/src/__tests__/api.test.ts` — Seed init, in-use deletion protection, anti-self-approval, locked published slugs, `409 EDIT_CONFLICT`, media magic-byte checks, reports & search
- `client/src/__tests__/markdownCodec.test.ts` — Markdown ↔ TipTap round-tripping
