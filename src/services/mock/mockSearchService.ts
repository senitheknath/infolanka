import { MOCK_POPULAR_SEARCHES, MOCK_RECENT_SEARCHES } from '@/data/mock/search';
import { MOCK_SEARCH_RESULTS, MOCK_SEARCH_TOTAL_COUNT } from '@/data/mock/services';
import type { PopularSearch, RecentSearch, SearchFilters, SearchResult } from '@/domain/types';
import { sanitizeQuery } from '@/utils/sanitizeQuery';
import type { SearchService } from '../searchService';

export class MockSearchService implements SearchService {
  async search(query: string, filters?: SearchFilters): Promise<SearchResult> {
    const cleanQuery = sanitizeQuery(query);
    if (!cleanQuery) {
      return {
        query: '',
        totalCount: 0,
        items: [],
      };
    }

    const typeFilter = filters?.type;
    const items =
      typeFilter && typeFilter !== 'all'
        ? MOCK_SEARCH_RESULTS.filter((item) => item.type === typeFilter)
        : MOCK_SEARCH_RESULTS;

    // Page 7 displays a hardcoded count of 14 for the unfiltered sample query while showing 3 items.
    const totalCount = !typeFilter || typeFilter === 'all' ? MOCK_SEARCH_TOTAL_COUNT : items.length;

    return {
      query: cleanQuery,
      totalCount,
      items,
    };
  }

  async getRecentSearches(): Promise<RecentSearch[]> {
    return MOCK_RECENT_SEARCHES;
  }

  async getPopularSearches(): Promise<PopularSearch[]> {
    return MOCK_POPULAR_SEARCHES;
  }
}
