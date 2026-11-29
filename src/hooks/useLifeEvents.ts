import { useQuery } from '@tanstack/react-query';
import { contentService } from '@/services';

export function useLifeEvents() {
  return useQuery({
    queryKey: ['life-events'],
    queryFn: () => contentService.getLifeEvents(),
  });
}
