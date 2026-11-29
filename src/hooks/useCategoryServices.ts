import { useQuery } from '@tanstack/react-query';
import { contentService } from '@/services';

export function useCategoryServices(categoryId: string, filterId?: string) {
  return useQuery({
    queryKey: ['category-services', categoryId, filterId ?? 'all'],
    queryFn: () => contentService.getCategoryServices(categoryId, filterId),
    enabled: Boolean(categoryId),
  });
}
