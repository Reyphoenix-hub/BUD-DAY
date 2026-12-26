import type { FriendRecord } from '@/src/types';

/**
 * Strictly isolated development-only sample fixtures.
 * NEVER auto-loaded into the user's real records.
 * Kept separate purely for future automated tests and optional manual QA.
 */
export const SAMPLE_FRIENDS_FIXTURE: FriendRecord[] = [
  {
    id: 'sample_only_1',
    name: 'Aanya Verma',
    birthday: { type: 'exact', month: 1, day: 2, year: 1998 },
    relationship: 'Friend',
    tags: ['college', 'coffee'],
    personalDetails: { favoriteDrink: 'Iced filter coffee' },
    notes: 'Loves handwritten postcards.',
    giftIdeas: [],
    reminder: { enabled: true, daysBefore: [7, 1, 0] },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sample_only_2',
    name: 'Rohan Nair',
    birthday: { type: 'approximate', kind: 'around_month', month: 5, label: 'Around May' },
    relationship: 'Colleague',
    tags: ['design', 'books'],
    personalDetails: {},
    notes: '',
    giftIdeas: [],
    reminder: { enabled: false, daysBefore: [7] },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];
