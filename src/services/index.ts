import { env } from '@/config/env';
import type { ContentService } from './contentService';
import { MockContentService } from './mock/mockContentService';
import { MockSearchService } from './mock/mockSearchService';
import type { SearchService } from './searchService';

const mockContentService = new MockContentService();
const mockSearchService = new MockSearchService();

function resolveContentService(): ContentService {
  if (env.dataSource === 'api') {
    // TODO(stage-2): Swap in ApiContentService(env.apiBaseUrl) when REST/DB backend is implemented.
    return mockContentService;
  }
  return mockContentService;
}

function resolveSearchService(): SearchService {
  if (env.dataSource === 'api') {
    // TODO(stage-2): Swap in ApiSearchService(env.apiBaseUrl) when search engine is connected.
    return mockSearchService;
  }
  return mockSearchService;
}

export const contentService: ContentService = resolveContentService();
export const searchService: SearchService = resolveSearchService();

export type { ContentService } from './contentService';
export type { SearchService } from './searchService';
