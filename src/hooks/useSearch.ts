import { useQuery } from '@tanstack/react-query';
import type { SearchFilters } from '@/domain/types';
import { searchService } from '@/services';
import { sanitizeQuery } from '@/utils/sanitizeQuery';

export function useSearch(query: string, filters?: SearchFilters) {
  const cleanQuery = sanitizeQuery(query);

  return useQuery({
    queryKey: ['search', cleanQuery, filters?.type ?? 'all', filters?.language ?? 'all'],
    queryFn: () => searchService.search(cleanQuery, filters),
    enabled: cleanQuery.length > 0,
  });
}

export function useRecentSearches() {
  return useQuery({
    queryKey: ['search', 'recent'],
    queryFn: () => searchService.getRecentSearches(),
  });
}

export function usePopularSearches() {
  return useQuery({
    queryKey: ['search', 'popular'],
    queryFn: () => searchService.getPopularSearches(),
  });
}
