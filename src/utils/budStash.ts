import type {
  AppNotification,
  FriendRecord,
  ScratchpadNote,
} from '@/src/types';

/**
 * Returns all people currently kept in BUD-STASH (archived or soft-deleted),
 * ordered most-recently-archived first.
 */
export function getArchivedFriends(friends: FriendRecord[]): FriendRecord[] {
  return friends
    .filter((f) => Boolean(f.archivedAt || f.deletedAt))
    .sort((a, b) => {
      const timeA = Date.parse(a.archivedAt ?? a.deletedAt ?? '') || 0;
      const timeB = Date.parse(b.archivedAt ?? b.deletedAt ?? '') || 0;
      if (timeA !== timeB) return timeB - timeA;
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
}

export function isFriendArchived(friend: FriendRecord | null | undefined): boolean {
  return Boolean(friend && (friend.archivedAt || friend.deletedAt));
}

/**
 * Moves a friend into BUD-STASH while preserving 100% of their original record
 * (same stable ID, birthday, personal details, notes, tags, gifts, checklist, reminders).
 * Suppresses active notifications for this person so archived entries never appear misleading.
 */
export function applyArchiveFriend(
  friends: FriendRecord[],
  notifications: AppNotification[],
  friendId: string,
  nowIso: string = new Date().toISOString()
): { friends: FriendRecord[]; notifications: AppNotification[]; archived: FriendRecord | null } {
  let archived: FriendRecord | null = null;
  const nextFriends = friends.map((friend) => {
    if (friend.id !== friendId) return friend;
    if (friend.archivedAt) {
      archived = friend;
      return friend;
    }
    const updated: FriendRecord = {
      ...friend,
      archivedAt: nowIso,
      deletedAt: null,
      updatedAt: nowIso,
    };
    archived = updated;
    return updated;
  });

  if (!archived) {
    return { friends, notifications, archived: null };
  }

  // Remove notifications referencing this archived person so none stay misleading.
  // If restored/undone later, reconcileNotifications cleanly regenerates due reminders with zero duplicates.
  const nextNotifications = notifications.filter((n) => n.friendId !== friendId);

  return {
    friends: nextFriends,
    notifications: nextNotifications,
    archived,
  };
}

/**
 * Restores an archived friend back to the active friend list using their original record
 * and stable ID — preserving every personal detail, gift idea, checklist task, and reminder setting.
 */
export function applyRestoreFriend(
  friends: FriendRecord[],
  friendId: string,
  nowIso: string = new Date().toISOString()
): { friends: FriendRecord[]; restored: FriendRecord | null } {
  let restored: FriendRecord | null = null;
  const nextFriends = friends.map((friend) => {
    if (friend.id !== friendId) return friend;
    if (!friend.archivedAt && !friend.deletedAt) {
      restored = friend;
      return friend;
    }
    const updated: FriendRecord = {
      ...friend,
      archivedAt: null,
      deletedAt: null,
      updatedAt: nowIso,
    };
    restored = updated;
    return updated;
  });

  return {
    friends: restored ? nextFriends : friends,
    restored,
  };
}

/**
 * Permanently deletes an archived friend record and cleans up all associated records:
 * - Removes the friend record (along with its embedded giftIdeas, preparationChecklist, and reminder config).
 * - Removes all notifications referencing the deleted friend ID.
 * - Detaches linkedFriendId on any scratchpad notes without deleting the note content.
 * - Leaves all unrelated friends, unassignedGiftIdeas, and general notes untouched.
 */
export function applyPermanentlyDeleteFriend(
  friends: FriendRecord[],
  notifications: AppNotification[],
  scratchpadNotes: ScratchpadNote[],
  friendId: string
): {
  friends: FriendRecord[];
  notifications: AppNotification[];
  scratchpadNotes: ScratchpadNote[];
  deleted: boolean;
} {
  const exists = friends.some((f) => f.id === friendId);
  if (!exists) {
    return { friends, notifications, scratchpadNotes, deleted: false };
  }

  const nextFriends = friends.filter((f) => f.id !== friendId);
  const nextNotifications = notifications.filter((n) => n.friendId !== friendId);
  const hasLinkedNote = scratchpadNotes.some((n) => n.linkedFriendId === friendId);
  const nextNotes = hasLinkedNote
    ? scratchpadNotes.map((n) =>
        n.linkedFriendId === friendId ? { ...n, linkedFriendId: null } : n
      )
    : scratchpadNotes;

  return {
    friends: nextFriends,
    notifications: nextNotifications,
    scratchpadNotes: nextNotes,
    deleted: true,
  };
}

export function formatArchivedDate(isoString: string | null | undefined): string {
  if (!isoString) return 'Recently';
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return 'Recently';
  return new Date(parsed).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
