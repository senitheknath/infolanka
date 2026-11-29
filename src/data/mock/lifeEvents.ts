import type { LifeEvent } from '@/domain/types';

export const MOCK_LIFE_EVENTS: LifeEvent[] = [
  { id: 'lost-id', label: 'I lost my ID', highlighted: false },
  { id: 'starting-business', label: 'Starting a business', highlighted: true },
  { id: 'having-baby', label: 'Having a baby', highlighted: false },
];
