<div align="center">

# Taprofind Admin Dashboard

Source code for the Taprofind admin console.<br>
Trilingual · Role-aware · Firebase-powered.

<br>

![React](https://img.shields.io/badge/React-19.3.1-149ECA?style=flat-square&logo=react&logoColor=white)
![Router](https://img.shields.io/badge/Router-7.18.7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-13.4.0-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

[Features](#features) · [Getting started](#getting-started) · [Firebase](#firebase) · [Deploy](#build--deploy) · [Branches](#branches)

</div>

<br>

> **`features/admin-dashboard`** is the editable source. The compiled build of this app lives on the [`main`](../../tree/main) branch.

## Preview

<div align="center">

<img src="docs/screenshots/login.png" alt="Taprofind sign-in screen" width="100%">
<br><sub><b>Sign in</b> · Sri Lankan landmarks backdrop</sub>

<br><br>

<img src="docs/screenshots/dashboard.png" alt="Taprofind dashboard in dark mode" width="100%">
<br><sub><b>Dashboard</b> · guides, reviews, records, alerts and content checks</sub>

</div>

## Features

| | |
| --- | --- |
| **Routes** | `/` `/guides` `/guides/:slug` `/contacts` `/agencies` `/documents` `/sources` `/media` `/review-queue` `/reports` `/settings`, each lazy-loaded |
| **Editorial workflow** | TipTap / ProseMirror authoring, live citizen-guide preview, 27 pre-publish validation checks, NFC Levenshtein fuzzy search |
| **Role guardrails** | `author` · `reviewer` · `publisher` · `admin` · `super_admin`, with no self-approval |
| **Media uploads** | PNG / JPEG / WebP up to 5 MB, stored in Firebase Storage |
| **Languages** | English · Sinhala · Tamil (`taprofind_ui_lang_v1`) |
| **Themes** | Light and dark (`taprofind_theme_v1`) |
| **PWA** | Standalone web manifest |

## Getting started

**Prerequisites:** Node.js 20+ and npm.

```bash
git clone https://github.com/senitheknath/taprofind.git
cd taprofind
git checkout features/admin-dashboard

npm install
npm run dev
```

The dev server prints a local URL, usually `http://localhost:5173`.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Create the production bundle |
| `npm run preview` | Serve the production bundle locally |

## Firebase

The app talks to the `taprofind-web` Firebase project:

| Service | Used for |
| --- | --- |
| **Auth** | Sign-in and role-based access |
| **Firestore** | Guides, agencies, contacts, documents, sources, reports |
| **Storage** | Media uploads |

Security rules, indexes, and seed tools live on [`features/data-base`](../../tree/features/data-base). Deploy them before pointing the dashboard at a new Firebase project.

> [!NOTE]
> Firebase web config values are public identifiers, not secrets. Access is controlled by your security rules. Never commit service-account keys or `.env` files with private credentials.

## Build & deploy

```bash
npm run build
```

The output is a static SPA bundle. Publishing it to `main` is what produces the compiled Admin Dashboard build.

> [!IMPORTANT]
> The app uses `createBrowserRouter` with root-absolute asset paths. Host it at the domain root `/` with an SPA fallback: `/** → /index.html` (HTTP `200`). Without it, refreshing any sub-route returns `404`.

<details>
<summary><b>Rewrite examples</b></summary>

<br>

**Firebase Hosting** · `firebase.json`

```json
{ "hosting": { "public": "dist", "rewrites": [{ "source": "**", "destination": "/index.html" }] } }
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

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Compiled static admin dashboard build |
| **`features/admin-dashboard`** | Admin dashboard source (you are here) |
| `features/data-base` | Firestore / Storage rules, indexes, seed tools |
| `features/frontend` | Citizen mobile app (React Native + Expo) |
| `test/json-structure` | Modular v2 JSON registries and HTML previewer |

<br>

<div align="center">
  <sub>Built for citizens · <b>Taprofind</b></sub>
</div>
