import type { ServiceItem } from '@/domain/types';

/**
 * Sample search result items shown on Page 7 ("renew passport").
 * TODO(design): Design mockup shows 3 cards with identical title/description/source
 * and a hardcoded header count of 14.
 */
export const MOCK_SEARCH_RESULTS: ServiceItem[] = [
  {
    id: 'search-passport-guide',
    categoryId: 'passports-travel',
    type: 'guide',
    title: 'Renew Sri Lankan Passport (All-Island)',
    agency: 'Dept. of Immigration & Emigration',
    description: 'Step-by-step online & one-day service process, fees, and required documents.',
    sourceDomain: 'immigration.gov.lk',
    sourceUrl: 'https://www.immigration.gov.lk/',
    verifiedDate: 'Verified 12 Nov 2026',
  },
  {
    id: 'search-passport-form',
    categoryId: 'passports-travel',
    type: 'form',
    title: 'Renew Sri Lankan Passport (All-Island)',
    agency: 'Dept. of Immigration & Emigration',
    description: 'Step-by-step online & one-day service process, fees, and required documents.',
    sourceDomain: 'immigration.gov.lk',
    sourceUrl: 'https://www.immigration.gov.lk/',
    verifiedDate: 'Verified 12 Nov 2026',
  },
  {
    id: 'search-passport-gazette',
    categoryId: 'passports-travel',
    type: 'gazette',
    title: 'Renew Sri Lankan Passport (All-Island)',
    agency: 'Dept. of Immigration & Emigration',
    description: 'Step-by-step online & one-day service process, fees, and required documents.',
    sourceDomain: 'immigration.gov.lk',
    sourceUrl: 'https://www.immigration.gov.lk/',
    verifiedDate: 'Verified 12 Nov 2026',
  },
];

/**
 * Sample services for Identity & Civil Registration (Page 9).
 * Also reused as placeholder services for other categories without dedicated screenshots.
 */
export const IDENTITY_CIVIL_SERVICES: ServiceItem[] = [
  {
    id: 'identity-birth-cert',
    categoryId: 'identity-civil',
    type: 'guide',
    title: 'Birth Certificate Copy (Sample data)',
    agency: "Registrar General's Department",
    description: 'Obtain a certified Sinhala, Tamil, or English birth certificate extract.',
    // TODO(design): Screenshot uses immigration.gov.lk as sample source for RGD.
    sourceDomain: 'immigration.gov.lk',
    sourceUrl: 'https://www.immigration.gov.lk/',
    subCategoryTag: 'birth-death',
  },
  {
    id: 'identity-lost-nic',
    categoryId: 'identity-civil',
    type: 'guide',
    title: 'Replace Lost National Identity Card (Sample data)',
    agency: 'Department for Registration of Persons',
    description: 'Police report, Grama Niladhari certification & one-day service fee.',
    // TODO(design): Screenshot uses immigration.gov.lk as sample source for DRP.
    sourceDomain: 'immigration.gov.lk',
    sourceUrl: 'https://www.immigration.gov.lk/',
    subCategoryTag: 'nic',
  },
  {
    id: 'identity-form-b63',
    categoryId: 'identity-civil',
    type: 'form',
    title: 'Form B-63 · Birth Certificate Application',
    agency: "Registrar General's Department",
    // TODO(design): Second line ("fees, and required documents.") and source chip are cut off in Page 9.
    description: 'Step-by-step online & one-day service process, fees, and required documents.',
    sourceDomain: 'immigration.gov.lk',
    sourceUrl: 'https://www.immigration.gov.lk/',
    subCategoryTag: 'birth-death',
  },
];

export const MOCK_SEARCH_TOTAL_COUNT = 14;
