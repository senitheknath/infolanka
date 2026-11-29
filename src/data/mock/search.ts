import type { PopularSearch, RecentSearch } from '@/domain/types';

export const MOCK_RECENT_SEARCHES: RecentSearch[] = [
  { id: 'recent-1', query: 'renew passport' },
  { id: 'recent-2', query: 'birth certificate registrar general' },
  { id: 'recent-3', query: 'driving licence medical' },
];

export const MOCK_POPULAR_SEARCHES: PopularSearch[] = [
  { id: 'pop-1', label: 'Lost NIC', query: 'Lost NIC' },
  { id: 'pop-2', label: 'Passport one-day', query: 'Passport one-day' },
  { id: 'pop-3', label: 'EPF balance', query: 'EPF balance' },
  {
    id: 'pop-4',
    // TODO(design): 4th popular chip is cut off on Page 6 starting with "Vehicl".
    label: 'Vehicle ...',
    query: 'Vehicle',
    isPlaceholder: true,
  },
];
