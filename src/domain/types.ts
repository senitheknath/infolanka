export type LanguageCode = 'en' | 'si' | 'ta';

export type ServiceType = 'guide' | 'form' | 'gazette';

export type IconName =
  | 'Home'
  | 'Search'
  | 'Grid'
  | 'Bookmark'
  | 'Menu'
  | 'Mic'
  | 'Filter'
  | 'Bell'
  | 'Check'
  | 'ChevronRight'
  | 'ChevronLeft'
  | 'ChevronDown'
  | 'MapPin'
  | 'Phone'
  | 'Mail'
  | 'Download'
  | 'Share'
  | 'ExternalLink'
  | 'Flag'
  | 'Shield'
  | 'FileText'
  | 'Clock'
  | 'Alert'
  | 'WifiOff'
  | 'Globe'
  | 'Close'
  | 'Scale'
  | 'Database';

export interface CategoryFilterChip {
  id: string;
  label: string;
}

export interface Category {
  id: string;
  name: string;
  fullTitle?: string;
  guideCount: number;
  iconName: IconName;
  subFilters?: CategoryFilterChip[];
  isPlaceholder?: boolean;
}

export interface ServiceItem {
  id: string;
  categoryId: string;
  type: ServiceType;
  title: string;
  agency: string;
  description: string;
  sourceDomain: string;
  sourceUrl?: string;
  verifiedDate?: string;
  subCategoryTag?: string;
}

export interface SearchFilters {
  type?: ServiceType | 'all';
  language?: LanguageCode;
}

export interface SearchResult {
  query: string;
  totalCount: number;
  items: ServiceItem[];
}

export interface LifeEvent {
  id: string;
  label: string;
  highlighted?: boolean;
}

export interface EmergencyNumber {
  id: string;
  number: string;
  label: string;
  variant: 'ambulance' | 'disaster' | 'police';
  iconName: IconName;
}

export interface RecentSearch {
  id: string;
  query: string;
}

export interface PopularSearch {
  id: string;
  label: string;
  query: string;
  isPlaceholder?: boolean;
}

export interface OnboardingStep {
  stepNumber: number;
  title: string;
  description: string;
}
