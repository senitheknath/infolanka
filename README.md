# taprofind

A mobile-friendly guide to Sri Lankan government services, with interactive steps, document checklists, fees, and official booking and contact links.

## Folder Structure

```text
taprofind/
├── service-guide-preview.html              # Interactive preview UI (auto-merges modular JSON files)
└── data/
    ├── registries/                         # Shared across all government services
    │   ├── departments.json                # Department IDs and localized names (DMT, NTMI, AASL, DRP, RGD)
    │   ├── office_contacts.json            # Office hotlines, WhatsApp, working hours, and locator links
    │   ├── documents.json                  # Reusable required_documents (NIC, birth certificate, NTMI medical, visas)
    │   └── official_sources.json           # Canonical government URLs (official_links)
    └── services/                           # Per-service workflow definitions
        └── driving_services/
            └── DMT_001.json                # How to get a driving licence (DMT)
```

## How the Data Is Organized

All JSON files follow the v2 (`2.0.0`) structure, separating shared government-wide entities (`data/registries/`) from individual service workflows (`data/services/`):

| File | Role | Key Contents |
| --- | --- | --- |
| [`data/registries/departments.json`](data/registries/departments.json) | Department directory | Maps codes (`DMT`, `NTMI`, `AASL`, `DRP`, `RGD`) to localized names. |
| [`data/registries/office_contacts.json`](data/registries/office_contacts.json) | Office contact methods | Stores phone numbers, WhatsApp links, `working_hours`, notes, and links to `departments.json` (`department_id`) and `official_sources.json` (`source_link_id`, `link_id`). |
| [`data/registries/documents.json`](data/registries/documents.json) | Reusable citizen documents | Defines shared `required_documents` (`nic_or_passport`, `original_birth_certificate`, `ntmi_medical_certificate`, foreign licence/visa items) and `how_to_get` links. |
| [`data/registries/official_sources.json`](data/registries/official_sources.json) | Canonical URLs | Holds the 12 verified official URLs referenced across services, fees, documents, and contacts. |
| [`data/services/driving_services/DMT_001.json`](data/services/driving_services/DMT_001.json) | Service workflow (`DMT_001`) | Defines application paths (`direct`, `driving_school`, `foreign_licence`), eligibility rules, steps, option cards, fees, and `related_links`. |

> **Note on schemas:** The JSON files include `$schema` pointers targeting `data/schemas/*.schema.json`; those schema files have not been added to the repository yet.

## Previewing Locally

[`service-guide-preview.html`](service-guide-preview.html) renders any v2 service guide directly in the browser with no build step.

### 1. Local HTTP Server (Auto-Loads All 5 Modular Files)

Serve the repository over HTTP so the browser can fetch the files under `data/`:

```bash
python -m http.server 8000
```

Then open:

- Default guide (`DMT_001`): `http://localhost:8000/service-guide-preview.html`
- Specific service file: `http://localhost:8000/service-guide-preview.html?file=data/services/driving_services/DMT_001.json`

Over HTTP, the preview page fetches all 4 registries from `data/registries/` and merges them with the active service JSON, scoping the **Official sources** footer to links referenced by that service.

### 2. Opening Directly (`file://`) or Drag-and-Drop

- Opening `service-guide-preview.html` directly via `file://` uses the built-in `#embedded-guide` fallback for `DMT_001` (since browsers restrict `fetch()` over `file://`).
- You can also click **Load JSON** or drag and drop one or more JSON files (a service guide, updated registry files, or all 5 files together) onto the page to preview changes immediately.

## Adding Another Service

1. Add any new departments, office contacts, documents, or official URLs to the appropriate files in `data/registries/`.
2. Create a new service file under `data/services/<category>/<SERVICE_ID>.json` referencing those shared IDs.
3. Open `service-guide-preview.html?file=data/services/<category>/<SERVICE_ID>.json` (or drop the file onto the preview page) to test it.
