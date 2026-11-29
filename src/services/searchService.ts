import type { PopularSearch, RecentSearch, SearchFilters, SearchResult } from '@/domain/types';

export interface SearchService {
  search(query: string, filters?: SearchFilters): Promise<SearchResult>;
  getRecentSearches(): Promise<RecentSearch[]>;
  getPopularSearches(): Promise<PopularSearch[]>;
}
