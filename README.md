# Web preview

- `driving-licence-preview.html` contains the UI and saves step progress in the browser.
- `driving-licence-guide.example.json` contains all the guide content.

## Run

## JSON structure

```
DMT_001
├── Service info
│   ├── schema_version, service_id, institution_id
│   └── category, service_type, status, last_verified
├── title and aliases
├── eligibility[]        Age and other eligibility rules
├── routes[]             Direct, driving school, or foreign licence
│   ├── overview_id  →   overviews
│   ├── step_ids[]   →   steps, in display order
│   └── option_ids[] →   options, for routes with independent choices
├── overviews            Intro text and links for each route
├── steps                Title, instructions, route notes, documents, actions
├── options              Title, instructions, and actions for each option
├── fees[]               Fee label, amount in LKR if known, and source URL
├── contact_groups       Named groups of phone, WhatsApp, and office links
├── related_links[]      Extra links shown on the first screen
└── official_sources[]   Reference URLs****

```

Keep service, route, and step IDs stable so existing progress still matches.

```
{
  "schema_version": 1,
  "service_id": "DMT_001",
  "institution_id": "DMT",
  "category": "driving_services",
  "title": {
    "en": "How to get a driving licence",
    "si": "",
    "ta": ""
  },
  "routes": [
    {
      "id": "direct",
      "flow_type": "stepper",
      "label": { "en": "Apply directly", "si": "", "ta": "" },
      "step_ids": ["register"]
    }
  ],
  "steps": {
    "register": {
      "title": { "en": "Register with DMT", "si": "", "ta": "" },
      "body": { "en": "Attend in person.", "si": "", "ta": "" },
      "documents": [
        {
          "id": "birth_cert",
          "label": { "en": "Original birth certificate", "si": "", "ta": "" }
        }
      ],
      "actions": [
        {
          "type": "open_url",
          "primary": true,
          "label": { "en": "Book DMT appointment", "si": "", "ta": "" },
          "url": "https://dmtappointments.dmt.gov.lk/"
        },
        {
          "type": "show_contacts",
          "label": { "en": "Contact DMT", "si": "", "ta": "" },
          "contact_group_id": "dmt_licensing"
        }
      ]
    }
  },
  "contact_groups": {
    "dmt_licensing": {
      "name": { "en": "Werahera Driving Licence Section", "si": "", "ta": "" },
      "actions": [
        {
          "type": "call",
          "label": { "en": "Call +94 11 251 8926", "si": "", "ta": "" },
          "number": "+94112518926"
        }
      ]
    }
  }
}

```
