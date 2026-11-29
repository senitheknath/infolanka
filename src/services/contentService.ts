import type { Category, EmergencyNumber, LifeEvent, ServiceItem } from '@/domain/types';

export interface ContentService {
  getCategories(): Promise<Category[]>;
  getHomeCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | null>;
  getCategoryServices(categoryId: string, filterId?: string): Promise<ServiceItem[]>;
  getLifeEvents(): Promise<LifeEvent[]>;
  getEmergencyNumbers(): Promise<EmergencyNumber[]>;
}
