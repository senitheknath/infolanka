<div align="center">


# Taprofind Admin Dashboard

Compiled production build of the Taprofind admin console.<br>
Trilingual · Role-aware · Firebase-powered.

<br>

![React](https://img.shields.io/badge/React-19.3.1-149ECA?style=flat-square&logo=react&logoColor=white)
![Router](https://img.shields.io/badge/Router-7.18.7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-13.4.0-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8?style=flat-square&logo=pwa&logoColor=white)

[Features](#features) · [Architecture](#architecture) · [Deploy](#deploy) · [Footprint](#footprint) · [Branches](#branches)

</div>

<br>

> **`main`** &nbsp;·&nbsp; commit `3175889` &nbsp;·&nbsp; 42 files &nbsp;·&nbsp; 2.19 MiB &nbsp;·&nbsp; Firebase project `taprofind-web`

## Features

| | |
| --- | --- |
| **Code-split routes** | 11 lazy pages: `/` `/guides` `/guides/:slug` `/contacts` `/agencies` `/documents` `/sources` `/media` `/review-queue` `/reports` `/settings` |
| **Editorial workflow** | TipTap / ProseMirror authoring, live citizen-guide preview, 27 pre-publish checks, NFC Levenshtein fuzzy search |
| **Role guardrails** | `author` · `reviewer` · `publisher` · `admin` · `super_admin`, with no self-approval |
| **Media uploads** | PNG / JPEG / WebP up to 5 MB, stored in Firebase Storage |
| **Languages** | English · Sinhala · Tamil (`taprofind_ui_lang_v1`) |
| **Themes** | Light and dark (`taprofind_theme_v1`) |

## Architecture

```mermaid
flowchart LR
    A["index.html<br>firebase-config.js"] --> B["App shell<br>Router + UI"]
    B --> C["11 lazy<br>route chunks"]
    C --> D["TipTap editor<br>27 validation rules"]
    B --> E["firebaseApi"]
    E --> F[("Auth · Firestore · Storage")]
```

## Deploy

> [!IMPORTANT]
> The app uses `createBrowserRouter` and root-absolute paths (`/assets/…`, `/brand/…`).
> Host it at the domain root `/` with an SPA fallback: `/** → /index.html` (HTTP `200`).
> Without it, refreshing any sub-route returns `404`.

<details>
<summary><b>Rewrite examples</b></summary>

<br>

**Firebase Hosting** · `firebase.json`

```json
{ "hosting": { "public": ".", "rewrites": [{ "source": "**", "destination": "/index.html" }] } }
```

**Netlify / Cloudflare Pages** · `_redirects`

```text
/*  /index.html  200
```

**Vercel** · `vercel.json`

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

**Nginx**

```nginx
location / { try_files $uri $uri/ /index.html; }
```

</details>

Make sure the production Firestore and Storage rules from `features/data-base` are deployed to `taprofind-web`.

## Footprint

```text
taprofind/
├── index.html              Root shell, fonts, modulepreload, entry bundle
├── firebase-config.js      Public Firebase config
├── manifest.webmanifest    Standalone PWA manifest
├── brand/                  4 PNG logos (emblem + horizontal lockup, light/dark)
└── assets/                 31 JS chunks · 1 CSS bundle · 1 WebP login backdrop
```

| Category | Files | Size |
| --- | ---: | ---: |
| JavaScript | 31 | 1.75 MiB |
| Brand PNGs | 4 | 247.0 KiB |
| Login backdrop (WebP) | 1 | 140.9 KiB |
| Stylesheet | 1 | 46.6 KiB |
| Root files | 5 | 10.8 KiB |

## Branches

| Branch | Purpose |
| --- | --- |
| **`main`** | Compiled static admin dashboard build |
| `features/admin-dashboard` | Admin dashboard source |
| `features/data-base` | Firestore / Storage rules, indexes, seed tools |
| `features/frontend` | Citizen mobile app (React Native + Expo) |
| `test/json-structure` | Modular v2 JSON registries and HTML previewer |

<br>

<div align="center">
  <sub>Built for citizens · <b>Taprofind</b></sub>
</div>
