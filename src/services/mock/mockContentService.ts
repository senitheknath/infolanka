import {
  ALL_CATEGORIES,
  HOME_FEATURED_CATEGORIES,
  KNOWN_CATEGORY_IDS,
} from '@/data/mock/categories';
import { MOCK_EMERGENCY_NUMBERS } from '@/data/mock/emergency';
import { MOCK_LIFE_EVENTS } from '@/data/mock/lifeEvents';
import { IDENTITY_CIVIL_SERVICES } from '@/data/mock/services';
import type { Category, EmergencyNumber, LifeEvent, ServiceItem } from '@/domain/types';
import type { ContentService } from '../contentService';

export class MockContentService implements ContentService {
  async getCategories(): Promise<Category[]> {
    return ALL_CATEGORIES;
  }

  async getHomeCategories(): Promise<Category[]> {
    return HOME_FEATURED_CATEGORIES;
  }

  async getCategoryById(id: string): Promise<Category | null> {
    if (!KNOWN_CATEGORY_IDS.has(id)) {
      return null;
    }
    const found =
      ALL_CATEGORIES.find((cat) => cat.id === id) ??
      HOME_FEATURED_CATEGORIES.find((cat) => cat.id === id);
    return found ?? null;
  }

  async getCategoryServices(categoryId: string, filterId?: string): Promise<ServiceItem[]> {
    if (!KNOWN_CATEGORY_IDS.has(categoryId)) {
      return [];
    }

    if (categoryId === 'identity-civil' && filterId && filterId !== 'all') {
      return IDENTITY_CIVIL_SERVICES.filter((item) => item.subCategoryTag === filterId);
    }

    // Stage 1: Other categories reuse the placeholder service list without inventing content.
    return IDENTITY_CIVIL_SERVICES;
  }

  async getLifeEvents(): Promise<LifeEvent[]> {
    return MOCK_LIFE_EVENTS;
  }

  async getEmergencyNumbers(): Promise<EmergencyNumber[]> {
    return MOCK_EMERGENCY_NUMBERS;
  }
}
