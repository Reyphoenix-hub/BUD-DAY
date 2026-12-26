import type { NavigationRoute } from '@/src/types';

export interface DeferredSectionMeta {
  title: string;
  plannedFor: string;
  summary: string;
  upcomingItems: string[];
}

export const DEFERRED_SECTIONS: Partial<
  Record<NavigationRoute, DeferredSectionMeta>
> = {};
