import { useQuery } from '@tanstack/react-query';
import { contentService } from '@/services';

export function useEmergencyNumbers() {
  return useQuery({
    queryKey: ['emergency-numbers'],
    queryFn: () => contentService.getEmergencyNumbers(),
  });
}
