import type { Category } from '@/domain/types';

/**
 * Home screen 3x3 Citizen Services grid (Page 5).
 * Ordered verbatim from Page 5 screenshot.
 * TODO(design): Screenshot contains duplicate placeholders ("Vehicles & DL" twice,
 * "Business" three times) and generic FileText icons for all tiles.
 */
export const HOME_FEATURED_CATEGORIES: Category[] = [
  {
    id: 'identity-civil',
    name: 'Identity & Civil',
    fullTitle: 'Identity & Civil Registration',
    guideCount: 42,
    iconName: 'FileText',
  },
  {
    id: 'vehicles-dl',
    name: 'Vehicles & DL',
    guideCount: 18,
    iconName: 'FileText',
  },
  {
    id: 'passports-travel',
    name: 'Passports',
    fullTitle: 'Passports & Travel',
    guideCount: 24,
    iconName: 'FileText',
  },
  {
    id: 'tax-revenue',
    name: 'Tax & Revenue',
    guideCount: 16,
    iconName: 'FileText',
  },
  {
    id: 'vehicles-dl-placeholder',
    name: 'Vehicles & DL',
    guideCount: 18,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'land-surveys',
    name: 'Land & Deeds',
    fullTitle: 'Land & Surveys',
    guideCount: 21,
    iconName: 'FileText',
  },
  {
    id: 'business-invest',
    name: 'Business',
    fullTitle: 'Business & Invest',
    guideCount: 19,
    iconName: 'FileText',
  },
  {
    id: 'business-placeholder-1',
    name: 'Business',
    guideCount: 19,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'business-placeholder-2',
    name: 'Business',
    guideCount: 19,
    iconName: 'FileText',
    isPlaceholder: true,
  },
];

/**
 * All 24 Service Categories (Page 8).
 * Tiles 1-15 match the 15 visible tiles on Page 8 ("Labour, EPF/ETF" is a single tile in screenshot).
 * TODO(design): Prompt split "Labour, EPF/ETF" on the comma; tiles 16-18 are clipped in Page 8
 * and tiles 19-24 are off-screen, so tiles 16-24 use placeholder labels until real names are provided.
 */
export const ALL_CATEGORIES: Category[] = [
  {
    id: 'identity-civil',
    name: 'Identity & Civil',
    fullTitle: 'Identity & Civil Registration',
    guideCount: 42,
    iconName: 'FileText',
    subFilters: [
      { id: 'all', label: 'All (42)' },
      { id: 'birth-death', label: 'Birth & Death' },
      { id: 'nic', label: 'NIC' },
      { id: 'marriage', label: 'Marriage' },
    ],
  },
  {
    id: 'passports-travel',
    name: 'Passports & Travel',
    guideCount: 24,
    iconName: 'FileText',
  },
  {
    id: 'vehicles-dl',
    name: 'Vehicles & DL',
    guideCount: 18,
    iconName: 'FileText',
  },
  {
    id: 'tax-revenue',
    name: 'Tax & Revenue',
    guideCount: 16,
    iconName: 'FileText',
  },
  {
    id: 'customs-trade',
    name: 'Customs & Trade',
    guideCount: 14,
    iconName: 'FileText',
  },
  {
    id: 'business-invest',
    name: 'Business & Invest',
    guideCount: 19,
    iconName: 'FileText',
  },
  {
    id: 'land-surveys',
    name: 'Land & Surveys',
    guideCount: 21,
    iconName: 'FileText',
  },
  {
    id: 'health-services',
    name: 'Health Services',
    guideCount: 15,
    iconName: 'FileText',
  },
  {
    id: 'education-exams',
    name: 'Education & Exams',
    guideCount: 20,
    iconName: 'FileText',
  },
  {
    id: 'labour-epf-etf',
    name: 'Labour, EPF/ETF',
    guideCount: 12,
    iconName: 'FileText',
  },
  {
    id: 'police-courts',
    name: 'Police & Courts',
    guideCount: 11,
    iconName: 'FileText',
  },
  {
    id: 'elections',
    name: 'Elections',
    guideCount: 8,
    iconName: 'FileText',
  },
  {
    id: 'divisional-sec',
    name: 'Divisional Sec.',
    guideCount: 14,
    iconName: 'FileText',
  },
  {
    id: 'social-welfare',
    name: 'Social Welfare',
    guideCount: 13,
    iconName: 'FileText',
  },
  {
    id: 'utilities',
    name: 'Utilities',
    guideCount: 10,
    iconName: 'FileText',
  },
  // TODO(design): Replace Category 16..24 placeholders with actual category names.
  {
    id: 'category-16',
    name: 'Category 16',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-17',
    name: 'Category 17',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-18',
    name: 'Category 18',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-19',
    name: 'Category 19',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-20',
    name: 'Category 20',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-21',
    name: 'Category 21',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-22',
    name: 'Category 22',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-23',
    name: 'Category 23',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
  {
    id: 'category-24',
    name: 'Category 24',
    guideCount: 0,
    iconName: 'FileText',
    isPlaceholder: true,
  },
];

export const KNOWN_CATEGORY_IDS = new Set<string>([
  ...ALL_CATEGORIES.map((category) => category.id),
  ...HOME_FEATURED_CATEGORIES.map((category) => category.id),
]);
