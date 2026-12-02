# InfoLanka (TaproFind)

A workspace for **TaproFind — Sri Lanka Government Information Center**, providing a local, file-backed multilingual (**English**, **සිංහල**, **தமிழ்**) CMS and structured flat-file data store for citizen information guides.

## Repository Layout

- [`admin dashboard/`](admin%20dashboard/README.md) — React 19.1 + Vite + TypeScript frontend CMS and Express 5 REST API backend.
- `data/` — Auto-managed UTF-8 JSON and media storage (`guides/`, `contacts/`, `agencies/`, `documents/`, `sources/`, `media/`, `_versions/`, `_trash/`, `_activity.json`, `index.json`).

## Quick Start

From the [`admin dashboard`](admin%20dashboard/README.md) directory:

```bash
cd "admin dashboard"
npm install && npm run dev
```

See [admin dashboard/README.md](admin%20dashboard/README.md) for the full architecture, scripts, API endpoints, data model, and testing documentation.
