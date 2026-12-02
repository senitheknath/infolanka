# TaproFind — Sri Lanka Government Information Center Admin Dashboard (CMS)

A local, file-backed editorial studio for creating and verifying multilingual (**English**, **සිංහල**, **தமிழ்**) citizen guides without touching any JSON. Guides are information-only and saved directly as validated, pretty-printed UTF-8 JSON files inside `../data`.

---

## Quick Start

From the `admin dashboard` directory:

```bash
npm install && npm run dev
```

This starts both servers concurrently:
- **Frontend (React + Vite)**: http://localhost:5173
- **Backend API (Express)**: http://localhost:3001

On first run, the backend automatically creates any missing subfolders inside `../data` (`guides/`, `contacts/`, `agencies/`, `documents/`, `sources/`, `media/`, `_versions/`, `_trash/`), seeds clearly marked `[SAMPLE]` placeholder records, and generates `../data/index.json`.

### Useful Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Express API (`3001`) and Vite dev server (`5173`) together |
| `npm test` | Run Vitest unit and API integration tests |
| `npm run build` | Typecheck and build server & client to `dist/` |
| `npm run lint` | Run ESLint across `shared`, `server`, and `client` |
| `npm run format` | Format codebase with Prettier |

---

## Folder Structure

```text
infolanka/
├── admin dashboard/
│   ├── client/
│   │   ├── src/
│   │   │   ├── api/                 # Typed REST client with actor headers & error parsing
│   │   │   ├── components/
│   │   │   │   ├── citizen/         # Reusable standalone CitizenGuideView + preview frame
│   │   │   │   ├── common/          # Design-system primitives, modals, drawers, brand mark
│   │   │   │   ├── editor/          # TipTap rich text, SearchOrCreatePicker, validation, history
│   │   │   │   │   └── blocks/      # Modular block editors + BLOCK_COMPONENT_MAP registry
│   │   │   │   ├── guides/          # Template-driven guide creation modal
│   │   │   │   └── layout/          # Sidebar navigation & Ctrl+K global search modal
│   │   │   ├── contexts/            # Actor role simulator, theme switcher (Light/Dark), toasts
│   │   │   ├── pages/               # Dashboard, Guides, Editor, Contacts, Agencies, Docs, Sources, Media, Review Queue, Reports, Settings
│   │   │   ├── styles/theme.css     # WCAG AA calibrated CSS variables & Tailwind v4 tokens
│   │   │   └── utils/               # Safe Markdown <-> TipTap codec & renderer
│   │   └── vite.config.ts
│   ├── server/
│   │   └── src/
│   │       ├── app.ts               # Express REST API, Zod validation, media upload, error handler
│   │       ├── atomicFs.ts          # Atomic temp-write + rename, NFC normalization, path-traversal guard, _trash archival
│   │       ├── paths.ts             # Resolves ../data safely relative to admin dashboard
│   │       ├── seed.ts              # Clearly labeled [SAMPLE] seed dataset
│   │       └── storage.ts           # FileStorage CRUD, index.json generation, versioning, usage & reports
│   └── shared/
│       └── src/
│           ├── blocks.ts            # Block metadata registry & step resequencing helpers
│           ├── fuzzy.ts             # Typo-tolerant multilingual (EN/SI/TA) fuzzy search
│           ├── ids.ts               # Lowercase prefixed ULIDs, slugify, deep Unicode NFC normalization
│           ├── parsers.ts           # Friendly LKR currency, ISO 8601 duration, SL phone & Markdown sanitizers
│           ├── templates.ts         # Apply / Renew / Replace / Install app / Pay fee guide templates
│           ├── validation.ts        # "Ready to publish" checklist rules
│           └── schemas/             # Shared Zod schemas for Guides, Contacts, Agencies, Documents, Sources
└── data/                            # File storage (auto-created & populated on first run)
    ├── guides/
    ├── contacts/
    ├── agencies/
    ├── documents/
    ├── sources/
    ├── media/
    ├── _versions/
    ├── _trash/
    └── index.json
```

---

## How to Add a New Block Type

Block editors are registry-driven so adding a new block type stays isolated and predictable:

1. **Update the shared schema** (`shared/src/schemas/guide.ts`):
   - Add the new block identifier to `BlockKindSchema` (e.g., `'checklist'`) and define any structured schema field on `GuideSchema` (optional with `.default(...)` to preserve backwards compatibility).
2. **Register block metadata & operations** (`shared/src/blocks.ts` & `client/src/components/editor/blocks/BlockRegistry.tsx`):
   - Add the label/description to `BLOCK_TYPES` in `shared/src/blocks.ts` and handle insertion/deletion in `BlockRegistry.tsx`.
3. **Create one block component** (`client/src/components/editor/blocks/<Name>Block.tsx`):
   - Implement `BlockEditorProps`, register it in `BLOCK_COMPONENT_MAP`, and render it in `client/src/components/citizen/CitizenGuideView.tsx` if it needs citizen-facing UI.

---

## Key Safeguards & Shortcuts

- **Atomic writes & UTF-8 NFC**: Every save writes to a temporary file in the target directory, syncs, and renames atomically, preserving raw Sinhala and Tamil UTF-8 characters (`NFC`).
- **No hard deletes**: Deleting a guide or unused record moves it to `data/_trash/` with a timestamp. Shared items used in guides cannot be deleted, only archived.
- **Edit conflict detection**: Concurrent edits are caught via file revision hashes (`409 EDIT_CONFLICT`) so officers never silently overwrite someone else's work.
- **Separation of duties**: Switch roles in **Settings** (`Author`, `Reviewer`, `Publisher`, `Admin`). An officer cannot approve a guide they authored.
- **Keyboard shortcuts**: `Ctrl+S` saves the active guide; `Ctrl+K` opens global search across all collections.
