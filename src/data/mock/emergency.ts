import type { EmergencyNumber } from '@/domain/types';

export const MOCK_EMERGENCY_NUMBERS: EmergencyNumber[] = [
  {
    id: 'ambulance',
    number: '1990',
    label: 'Ambulance',
    variant: 'ambulance',
    iconName: 'Phone',
  },
  {
    id: 'disaster',
    number: '117',
    label: 'Disaster',
    variant: 'disaster',
    iconName: 'Alert',
  },
  {
    id: 'police',
    number: '119',
    label: 'Police',
    variant: 'police',
    iconName: 'Shield',
  },
];
