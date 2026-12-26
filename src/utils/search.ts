import type {
  ComputedBirthdayMeta,
  FriendFilterState,
  FriendRecord,
} from '@/src/types';
import { computeBirthdayMeta } from './birthday';
import {
  doesFriendMatchMonth,
  doesFriendMatchUpcomingWindow,
} from './calendar';

export interface EnrichedFriend {
  friend: FriendRecord;
  meta: ComputedBirthdayMeta;
}

/**
 * Checks whether a friend matches a free-text query across name, nickname,
 * relationship, tags, personal details, and notes.
 * Forgiving of casing, extra spaces, and partial matches.
 */
export function matchesFriendQuery(friend: FriendRecord, rawQuery: string): boolean {
  const query = rawQuery.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!query) return true;

  const parts: string[] = [
    friend.name,
    friend.nickname ?? '',
    friend.relationship ?? '',
    friend.notes ?? '',
    ...friend.tags,
  ];

  if (friend.personalDetails) {
    Object.values(friend.personalDetails).forEach((val) => {
      if (typeof val === 'string') {
        parts.push(val);
      } else if (Array.isArray(val)) {
        parts.push(...val);
      }
    });
  }

  const haystack = parts.join(' ').replace(/\s+/g, ' ').toLowerCase();
  return query.split(' ').every((token) => haystack.includes(token));
}

export function filterAndSortFriends(
  friends: FriendRecord[],
  filters: FriendFilterState,
  referenceDate: Date = new Date()
): EnrichedFriend[] {
  const active = friends.filter((f) => !f.archivedAt && !f.deletedAt);
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  const enriched: EnrichedFriend[] = active.map((friend) => ({
    friend,
    meta: computeBirthdayMeta(friend.birthday, referenceDate),
  }));

  const filtered = enriched.filter(({ friend, meta }) => {
    if (!matchesFriendQuery(friend, filters.query)) return false;

    if (
      filters.relationship &&
      (friend.relationship ?? '').toLowerCase() !==
        filters.relationship.toLowerCase()
    ) {
      return false;
    }

    if (
      filters.tag &&
      !friend.tags.some(
        (t) => t.toLowerCase() === (filters.tag as string).toLowerCase()
      )
    ) {
      return false;
    }

    switch (filters.period) {
      case 'today':
        return meta.isToday;
      case 'next7':
        return doesFriendMatchUpcomingWindow(friend, 7, referenceDate);
      case 'next30':
        return doesFriendMatchUpcomingWindow(friend, 30, referenceDate);
      case 'this_month':
        return doesFriendMatchMonth(friend, currentYear, currentMonth);
      case 'all':
      default:
        return true;
    }
  });

  filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case 'name_asc':
        return a.friend.name.localeCompare(b.friend.name, undefined, {
          sensitivity: 'base',
        });
      case 'name_desc':
        return b.friend.name.localeCompare(a.friend.name, undefined, {
          sensitivity: 'base',
        });
      case 'recent': {
        const timeA = Date.parse(a.friend.createdAt) || 0;
        const timeB = Date.parse(b.friend.createdAt) || 0;
        if (timeA !== timeB) return timeB - timeA;
        return a.friend.name.localeCompare(b.friend.name, undefined, {
          sensitivity: 'base',
        });
      }
      case 'soonest':
      default: {
        // Exact birthdays tie-break ahead of approximate dates on the same day count
        if (a.meta.daysRemaining !== b.meta.daysRemaining) {
          return a.meta.daysRemaining - b.meta.daysRemaining;
        }
        if (a.meta.isApproximate !== b.meta.isApproximate) {
          return a.meta.isApproximate ? 1 : -1;
        }
        return a.friend.name.localeCompare(b.friend.name, undefined, {
          sensitivity: 'base',
        });
      }
    }
  });

  return filtered;
}

export function getPeriodCounts(
  friends: FriendRecord[],
  referenceDate: Date = new Date()
): { all: number; today: number; next7: number; next30: number; this_month: number } {
  const active = friends.filter((f) => !f.archivedAt && !f.deletedAt);
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;
  let today = 0;
  let next7 = 0;
  let next30 = 0;
  let thisMonth = 0;

  for (const friend of active) {
    const meta = computeBirthdayMeta(friend.birthday, referenceDate);
    if (meta.isToday) today += 1;
    if (doesFriendMatchUpcomingWindow(friend, 7, referenceDate)) next7 += 1;
    if (doesFriendMatchUpcomingWindow(friend, 30, referenceDate)) next30 += 1;
    if (doesFriendMatchMonth(friend, currentYear, currentMonth)) thisMonth += 1;
  }

  return {
    all: active.length,
    today,
    next7,
    next30,
    this_month: thisMonth,
  };
}

/**
 * Returns ALL friends who share the single soonest upcoming birthday window.
 * Exact birthdays take priority over approximate dates when calculating the spotlight group
 * if both exist at the same day offset.
 */
export function getNextBirthdaySpotlightGroup(
  friends: FriendRecord[],
  referenceDate: Date = new Date()
): EnrichedFriend[] {
  const active = friends.filter((f) => !f.archivedAt && !f.deletedAt);
  if (active.length === 0) return [];

  const enriched = active.map((friend) => ({
    friend,
    meta: computeBirthdayMeta(friend.birthday, referenceDate),
  }));

  enriched.sort((a, b) => {
    if (a.meta.daysRemaining !== b.meta.daysRemaining) {
      return a.meta.daysRemaining - b.meta.daysRemaining;
    }
    if (a.meta.isApproximate !== b.meta.isApproximate) {
      return a.meta.isApproximate ? 1 : -1;
    }
    return a.friend.name.localeCompare(b.friend.name);
  });

  const targetDays = enriched[0].meta.daysRemaining;
  const targetApprox = enriched[0].meta.isApproximate;

  return enriched.filter(
    (entry) =>
      entry.meta.daysRemaining === targetDays &&
      entry.meta.isApproximate === targetApprox
  );
}

export function extractAvailableRelationships(friends: FriendRecord[]): string[] {
  const set = new Set<string>();
  friends.forEach((f) => {
    if (!f.archivedAt && !f.deletedAt && f.relationship) {
      set.add(f.relationship);
    }
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function extractAvailableTags(friends: FriendRecord[]): string[] {
  const set = new Set<string>();
  friends.forEach((f) => {
    if (!f.archivedAt && !f.deletedAt) {
      f.tags.forEach((t) => {
        if (t.trim()) set.add(t.trim());
      });
    }
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
