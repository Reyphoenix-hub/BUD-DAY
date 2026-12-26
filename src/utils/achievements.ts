import type {
  AchievementsState,
  ChecklistCategoryId,
  ChecklistMilestoneRecord,
  FriendRecord,
  UnlockedFriendBadge,
} from '@/src/types';

export interface FriendBadgeDefinition {
  id: string;
  threshold: number;
  name: string;
  description: string;
  tier: number; // Escalating visual intricacy tier
}

export interface ChecklistCategoryDefinition {
  id: ChecklistCategoryId;
  title: string;
  descriptionTemplate: (target: number) => string;
  count: number;
  nextTarget: number;
  previousTarget: number;
  progressInStep: number;
  stepSize: number;
}

export interface ReconcileAchievementsResult {
  nextState: AchievementsState;
  changed: boolean;
  newlyUnlockedBadges: UnlockedFriendBadge[];
  newlyCompletedChecklist: ChecklistMilestoneRecord[];
}

const NAMED_FRIEND_MILESTONES: Record<
  number,
  { name: string; description: string; tier: number }
> = {
  1: {
    name: 'First Memory',
    description: 'The very first star in your personal constellation.',
    tier: 1,
  },
  3: {
    name: 'Growing Circle',
    description: 'A warm beginning—three people kept close in mind.',
    tier: 2,
  },
  5: {
    name: 'Familiar Faces',
    description: 'Five meaningful dates saved where you will not miss them.',
    tier: 3,
  },
  10: {
    name: 'Circle of Ten',
    description: 'Double digits of people you have chosen to remember.',
    tier: 4,
  },
  20: {
    name: 'Twenty Connections',
    description: 'A thriving constellation of friends, family, and familiar lives.',
    tier: 5,
  },
  50: {
    name: 'Fifty Memories',
    description: 'Half a hundred birthdays held with quiet care.',
    tier: 6,
  },
  100: {
    name: 'Century of Connections',
    description: 'One hundred people remembered across every season of the year.',
    tier: 7,
  },
  200: {
    name: 'Two Hundred Memories',
    description: 'An expansive sky of shared moments and thoughtful wishes.',
    tier: 8,
  },
  300: {
    name: 'Three Hundred Connections',
    description: 'Three hundred stories mapped gently across your calendar.',
    tier: 9,
  },
  400: {
    name: 'Four Hundred Connections',
    description: 'Four hundred lights shining brightly in your keepsake universe.',
    tier: 10,
  },
  500: {
    name: 'Five Hundred Connections',
    description: 'Five hundred people remembered—an extraordinary archive of care.',
    tier: 11,
  },
};

export const INITIAL_FRIEND_THRESHOLDS = [
  1, 3, 5, 10, 20, 50, 100, 200, 300, 400, 500,
] as const;

const HUNDREDS_WORDS: Record<number, string> = {
  1: 'One Hundred',
  2: 'Two Hundred',
  3: 'Three Hundred',
  4: 'Four Hundred',
  5: 'Five Hundred',
  6: 'Six Hundred',
  7: 'Seven Hundred',
  8: 'Eight Hundred',
  9: 'Nine Hundred',
  10: 'One Thousand',
};

export function getFriendBadgeId(threshold: number): string {
  return `badge_friends_${threshold}`;
}

export function getChecklistMilestoneId(
  categoryId: ChecklistCategoryId,
  threshold: number
): string {
  return `check_${categoryId}_${threshold}`;
}

export function buildFriendBadgeDefinition(
  threshold: number
): FriendBadgeDefinition {
  const named = NAMED_FRIEND_MILESTONES[threshold];
  if (named) {
    return {
      id: getFriendBadgeId(threshold),
      threshold,
      name: named.name,
      description: named.description,
      tier: named.tier,
    };
  }

  const hundreds = threshold / 100;
  const wordPrefix =
    Number.isInteger(hundreds) && HUNDREDS_WORDS[hundreds]
      ? HUNDREDS_WORDS[hundreds]
      : `${threshold.toLocaleString()}`;

  return {
    id: getFriendBadgeId(threshold),
    threshold,
    name: `${wordPrefix} Connections`,
    description: `${threshold.toLocaleString()} active people remembered inside your BUD-DAY constellation.`,
    tier: 11 + Math.max(1, Math.floor((threshold - 500) / 100)),
  };
}

/**
 * Generates all friend milestone thresholds up to at least `maxThreshold`.
 * Initial milestones: 1, 3, 5, 10, 20, 50, 100, 200, 300, 400, 500, then +100 forever.
 */
export function getFriendThresholdsUpTo(maxThreshold: number): number[] {
  const list: number[] = [...INITIAL_FRIEND_THRESHOLDS];
  let current = 500;
  while (current < maxThreshold) {
    current += 100;
    list.push(current);
  }
  return list;
}

/**
 * Returns the next friend milestone strictly above `activeCount`.
 */
export function getNextFriendThreshold(activeCount: number): number {
  for (const t of INITIAL_FRIEND_THRESHOLDS) {
    if (activeCount < t) return t;
  }
  return Math.floor(activeCount / 100) * 100 + 100;
}

/**
 * Builds a bounded, scalable catalog for display:
 * always includes the core 11 milestones (1..500) plus any earned or reached +100 milestones
 * and up to 2 upcoming locked milestones beyond the user's progress.
 */
export function getFriendBadgeCatalog(
  activeCount: number,
  unlockedBadges: Record<string, UnlockedFriendBadge>
): FriendBadgeDefinition[] {
  const highestEarned = Object.values(unlockedBadges).reduce(
    (max, b) => Math.max(max, b.threshold),
    0
  );
  const highestRelevant = Math.max(activeCount, highestEarned);
  const maxThreshold =
    highestRelevant >= 400
      ? Math.floor(highestRelevant / 100) * 100 + 200
      : 500;

  return getFriendThresholdsUpTo(maxThreshold).map(buildFriendBadgeDefinition);
}

/**
 * Central active-friend selector shared across BUD-DAY.
 * Excludes people in BUD-STASH (archivedAt) or any deleted state (deletedAt).
 */
export function getActiveFriends(friends: FriendRecord[]): FriendRecord[] {
  return friends.filter((friend) => !friend.archivedAt && !friend.deletedAt);
}

export function getActiveFriendCount(friends: FriendRecord[]): number {
  return getActiveFriends(friends).length;
}

/**
 * Live count of active people with a confirmed EXACT birthday.
 * Approximate birthdays never count.
 */
export function countExactBirthdaysKnown(friends: FriendRecord[]): number {
  return getActiveFriends(friends).filter(
    (friend) => friend.birthday && friend.birthday.type === 'exact'
  ).length;
}

/**
 * Live count of active people with at least one non-empty personal note.
 * Multiple notes or long notes still count each person strictly once.
 */
export function countFriendsWithNotes(friends: FriendRecord[]): number {
  return getActiveFriends(friends).filter(
    (friend) => typeof friend.notes === 'string' && friend.notes.trim().length > 0
  ).length;
}

/**
 * Returns true if a person has at least one meaningful saved detail beyond
 * their basic name, birthday, and relationship label.
 */
export function hasQualifyingPersonalDetails(friend: FriendRecord): boolean {
  const details = friend.personalDetails;
  if (!details || typeof details !== 'object') return false;

  for (const [, value] of Object.entries(details)) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return true;
    }
    if (Array.isArray(value) && value.some((item) => typeof item === 'string' && item.trim().length > 0)) {
      return true;
    }
  }
  return false;
}

/**
 * Live count of active people with at least one qualifying personal detail.
 * Each person counts strictly once regardless of how many fields are filled.
 */
export function countFriendsWithPersonalDetails(friends: FriendRecord[]): number {
  return getActiveFriends(friends).filter(hasQualifyingPersonalDetails).length;
}

/**
 * Checklist milestones advance strictly in increments of 10: 10, 20, 30, ...
 */
export function getNextChecklistTarget(currentCount: number): number {
  const safe = Math.max(0, Math.floor(currentCount));
  return Math.floor(safe / 10) * 10 + 10;
}

export function buildChecklistCategories(
  friends: FriendRecord[]
): ChecklistCategoryDefinition[] {
  const exactCount = countExactBirthdaysKnown(friends);
  const notesCount = countFriendsWithNotes(friends);
  const detailsCount = countFriendsWithPersonalDetails(friends);

  const build = (
    id: ChecklistCategoryId,
    title: string,
    count: number,
    descriptionTemplate: (target: number) => string
  ): ChecklistCategoryDefinition => {
    const nextTarget = getNextChecklistTarget(count);
    const previousTarget = nextTarget - 10;
    return {
      id,
      title,
      descriptionTemplate,
      count,
      nextTarget,
      previousTarget,
      progressInStep: Math.max(0, Math.min(10, count - previousTarget)),
      stepSize: 10,
    };
  };

  return [
    build(
      'exact_birthdays',
      'Know Their Exact BUD-DAY',
      exactCount,
      (target) => `Know the exact birthday of ${target} people.`
    ),
    build(
      'personal_notes',
      'Remember the Little Things',
      notesCount,
      (target) => `Add a personal note about ${target} people.`
    ),
    build(
      'personal_details',
      'Know Them a Little Better',
      detailsCount,
      (target) => `Add personal details about ${target} people.`
    ),
  ];
}

/**
 * Reconciles persistent achievement history against live saved friend records.
 * - Never revokes a previously unlocked friend badge if active count drops.
 * - Never erases checklist milestone history if counts decrease.
 * - Never duplicates records or re-triggers celebrations for already-unlocked badges.
 */
export function reconcileAchievements(
  friends: FriendRecord[],
  current: AchievementsState | undefined,
  nowIso: string = new Date().toISOString()
): ReconcileAchievementsResult {
  const safeCurrent: AchievementsState = current ?? {
    unlockedBadges: {},
    checklistHistory: {},
  };

  const activeCount = getActiveFriendCount(friends);
  const nextUnlocked: Record<string, UnlockedFriendBadge> = {
    ...safeCurrent.unlockedBadges,
  };
  const newlyUnlockedBadges: UnlockedFriendBadge[] = [];

  if (activeCount >= 1) {
    const eligibleThresholds = getFriendThresholdsUpTo(activeCount).filter(
      (t) => t <= activeCount
    );
    for (const threshold of eligibleThresholds) {
      const id = getFriendBadgeId(threshold);
      if (nextUnlocked[id]) continue;
      const def = buildFriendBadgeDefinition(threshold);
      const record: UnlockedFriendBadge = {
        id,
        threshold,
        name: def.name,
        unlockedAt: nowIso,
        celebrationShown: false,
      };
      nextUnlocked[id] = record;
      newlyUnlockedBadges.push(record);
    }
  }

  const nextChecklistHistory: Record<string, ChecklistMilestoneRecord> = {
    ...safeCurrent.checklistHistory,
  };
  const newlyCompletedChecklist: ChecklistMilestoneRecord[] = [];

  const categoryCounts: { id: ChecklistCategoryId; count: number }[] = [
    { id: 'exact_birthdays', count: countExactBirthdaysKnown(friends) },
    { id: 'personal_notes', count: countFriendsWithNotes(friends) },
    { id: 'personal_details', count: countFriendsWithPersonalDetails(friends) },
  ];

  for (const { id: categoryId, count } of categoryCounts) {
    const highestTen = Math.floor(count / 10) * 10;
    for (let threshold = 10; threshold <= highestTen; threshold += 10) {
      const milestoneId = getChecklistMilestoneId(categoryId, threshold);
      if (nextChecklistHistory[milestoneId]) continue;
      const record: ChecklistMilestoneRecord = {
        id: milestoneId,
        categoryId,
        threshold,
        completedAt: nowIso,
      };
      nextChecklistHistory[milestoneId] = record;
      newlyCompletedChecklist.push(record);
    }
  }

  const changed =
    newlyUnlockedBadges.length > 0 || newlyCompletedChecklist.length > 0;

  return {
    nextState: changed
      ? {
          unlockedBadges: nextUnlocked,
          checklistHistory: nextChecklistHistory,
        }
      : safeCurrent,
    changed,
    newlyUnlockedBadges,
    newlyCompletedChecklist,
  };
}

/**
 * Marks specific badge IDs as celebrated so their unlock celebration never repeats.
 */
export function markBadgesCelebrated(
  current: AchievementsState,
  badgeIds: string[]
): AchievementsState {
  if (badgeIds.length === 0) return current;
  let changed = false;
  const nextUnlocked: Record<string, UnlockedFriendBadge> = {
    ...current.unlockedBadges,
  };
  for (const id of badgeIds) {
    const existing = nextUnlocked[id];
    if (existing && !existing.celebrationShown) {
      nextUnlocked[id] = { ...existing, celebrationShown: true };
      changed = true;
    }
  }
  return changed ? { ...current, unlockedBadges: nextUnlocked } : current;
}

export function getUncelebratedBadges(
  state: AchievementsState
): UnlockedFriendBadge[] {
  return Object.values(state.unlockedBadges)
    .filter((b) => !b.celebrationShown)
    .sort((a, b) => a.threshold - b.threshold);
}
