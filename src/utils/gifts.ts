import type {
  FriendRecord,
  GiftIdea,
  ScratchpadNote,
  ShoppingPlatformId,
} from '@/src/types';
import { getActiveFriends } from './achievements';
import { createId } from './format';
import { sanitizeExternalUrl } from './shoppingPlatforms';

export interface SaveGiftInput {
  title: string;
  note?: string;
  link?: string;
  platform?: ShoppingPlatformId;
  recipientId?: string | null;
  sourceNoteId?: string;
}

export interface UpdateGiftPatch {
  title: string;
  note?: string;
  link?: string;
  platform?: ShoppingPlatformId;
  nextRecipientId: string | null;
}

export interface GroupedRecipientGifts {
  friend: FriendRecord;
  gifts: GiftIdea[];
}

export interface GiftCollectionSnapshot {
  assignedGroups: GroupedRecipientGifts[];
  unassignedGifts: GiftIdea[];
  totalGiftCount: number;
}

/**
 * Adds a gift idea strictly once — either into the chosen friend's giftIdeas
 * (single source of truth with Step 2 profiles) or into unassignedGiftIdeas.
 */
export function applyAddGiftIdea(
  friends: FriendRecord[],
  unassigned: GiftIdea[],
  input: SaveGiftInput,
  nowIso: string = new Date().toISOString()
): { friends: FriendRecord[]; unassignedGiftIdeas: GiftIdea[]; created: GiftIdea | null } {
  const title = input.title.trim();
  if (!title) {
    return { friends, unassignedGiftIdeas: unassigned, created: null };
  }

  const cleanLink = sanitizeExternalUrl(input.link) ?? undefined;
  const idea: GiftIdea = {
    id: createId('gift'),
    title,
    note: input.note?.trim() || undefined,
    link: cleanLink,
    platform: input.platform,
    sourceNoteId: input.sourceNoteId,
    createdAt: nowIso,
  };

  const targetId = input.recipientId ?? null;
  const friendExists =
    targetId !== null &&
    friends.some((f) => f.id === targetId && !f.archivedAt && !f.deletedAt);

  if (friendExists) {
    return {
      friends: friends.map((f) =>
        f.id === targetId
          ? { ...f, giftIdeas: [idea, ...f.giftIdeas], updatedAt: nowIso }
          : f
      ),
      unassignedGiftIdeas: unassigned,
      created: idea,
    };
  }

  return {
    friends,
    unassignedGiftIdeas: [idea, ...unassigned],
    created: idea,
  };
}

/**
 * Atomically updates a gift idea and optionally reassigns it between friends
 * and/or unassignedGiftIdeas — keeping the same stable ID and zero duplicates.
 */
export function applyUpdateAnyGiftIdea(
  friends: FriendRecord[],
  unassigned: GiftIdea[],
  ideaId: string,
  patch: UpdateGiftPatch,
  nowIso: string = new Date().toISOString()
): { friends: FriendRecord[]; unassignedGiftIdeas: GiftIdea[] } {
  const title = patch.title.trim();
  if (!title) {
    return { friends, unassignedGiftIdeas: unassigned };
  }

  // Locate the existing record across both assigned and unassigned collections
  let existing: GiftIdea | null = null;

  for (const friend of friends) {
    const match = friend.giftIdeas.find((g) => g.id === ideaId);
    if (match) {
      existing = match;
      break;
    }
  }
  if (!existing) {
    existing = unassigned.find((g) => g.id === ideaId) ?? null;
  }
  if (!existing) {
    return { friends, unassignedGiftIdeas: unassigned };
  }

  const cleanLink =
    patch.link !== undefined
      ? sanitizeExternalUrl(patch.link) ?? undefined
      : existing.link;

  const updatedIdea: GiftIdea = {
    ...existing,
    title,
    note: patch.note !== undefined ? patch.note.trim() || undefined : existing.note,
    link: cleanLink,
    platform: patch.platform !== undefined ? patch.platform : existing.platform,
  };

  // Strip the ID from every location first to guarantee zero duplicates
  const strippedFriends = friends.map((f) =>
    f.giftIdeas.some((g) => g.id === ideaId)
      ? {
          ...f,
          giftIdeas: f.giftIdeas.filter((g) => g.id !== ideaId),
          updatedAt: nowIso,
        }
      : f
  );
  const strippedUnassigned = unassigned.filter((g) => g.id !== ideaId);

  const nextTarget = patch.nextRecipientId ?? null;
  const targetExists =
    nextTarget !== null &&
    strippedFriends.some(
      (f) => f.id === nextTarget && !f.archivedAt && !f.deletedAt
    );

  if (targetExists) {
    return {
      friends: strippedFriends.map((f) =>
        f.id === nextTarget
          ? {
              ...f,
              giftIdeas: [updatedIdea, ...f.giftIdeas],
              updatedAt: nowIso,
            }
          : f
      ),
      unassignedGiftIdeas: strippedUnassigned,
    };
  }

  return {
    friends: strippedFriends,
    unassignedGiftIdeas: [updatedIdea, ...strippedUnassigned],
  };
}

/**
 * Deletes a gift idea from whichever list owns it (never leaves orphan copies).
 */
export function applyDeleteAnyGiftIdea(
  friends: FriendRecord[],
  unassigned: GiftIdea[],
  ideaId: string,
  nowIso: string = new Date().toISOString()
): { friends: FriendRecord[]; unassignedGiftIdeas: GiftIdea[] } {
  return {
    friends: friends.map((f) =>
      f.giftIdeas.some((g) => g.id === ideaId)
        ? {
            ...f,
            giftIdeas: f.giftIdeas.filter((g) => g.id !== ideaId),
            updatedAt: nowIso,
          }
        : f
    ),
    unassignedGiftIdeas: unassigned.filter((g) => g.id !== ideaId),
  };
}

/**
 * Builds the live grouped gift snapshot for My Collection and Gift Finder preview.
 * Excludes archived/deleted friends from assigned groups.
 */
export function buildGiftCollectionSnapshot(
  friends: FriendRecord[],
  unassigned: GiftIdea[]
): GiftCollectionSnapshot {
  const active = getActiveFriends(friends);
  const assignedGroups: GroupedRecipientGifts[] = active
    .filter((f) => f.giftIdeas.length > 0)
    .map((friend) => ({ friend, gifts: friend.giftIdeas }))
    .sort((a, b) => a.friend.name.localeCompare(b.friend.name));

  const assignedTotal = assignedGroups.reduce(
    (sum, group) => sum + group.gifts.length,
    0
  );

  return {
    assignedGroups,
    unassignedGifts: unassigned,
    totalGiftCount: assignedTotal + unassigned.length,
  };
}

/**
 * Flattens recent gifts across active friends and unassigned ideas for compact previews.
 */
export function getRecentGiftEntries(
  friends: FriendRecord[],
  unassigned: GiftIdea[],
  limit = 4
): { idea: GiftIdea; recipientName: string | null; recipientId: string | null }[] {
  const active = getActiveFriends(friends);
  const all: {
    idea: GiftIdea;
    recipientName: string | null;
    recipientId: string | null;
  }[] = [];

  for (const friend of active) {
    for (const idea of friend.giftIdeas) {
      all.push({ idea, recipientName: friend.name, recipientId: friend.id });
    }
  }
  for (const idea of unassigned) {
    all.push({ idea, recipientName: null, recipientId: null });
  }

  return all
    .sort((a, b) => Date.parse(b.idea.createdAt) - Date.parse(a.idea.createdAt))
    .slice(0, limit);
}

/**
 * Filters non-empty global scratchpad notes ordered most-recently-updated first.
 */
export function getVisibleScratchpadNotes(
  notes: ScratchpadNote[]
): ScratchpadNote[] {
  return [...notes]
    .filter((n) => n.content.trim().length > 0)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}
