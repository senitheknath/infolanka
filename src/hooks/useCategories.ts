import { useQuery } from '@tanstack/react-query';
import { contentService } from '@/services';

export function useCategories() {
  return useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => contentService.getCategories(),
  });
}

export function useHomeCategories() {
  return useQuery({
    queryKey: ['categories', 'home'],
    queryFn: () => contentService.getHomeCategories(),
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: ['categories', 'detail', id],
    queryFn: () => contentService.getCategoryById(id),
    enabled: Boolean(id),
  });
}
