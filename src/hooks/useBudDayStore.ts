import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cacheThemeLocally,
  createDefaultSettings,
  createEmptyDatabase,
  loadBudDayDatabase,
  saveBudDayDatabase,
} from '@/src/data/storage';
import { DEFAULT_THEME_ID } from '@/src/features/themes/themes';
import type {
  ActivityEvent,
  AppSettings,
  BudDayDatabase,
  ExactBirthday,
  FriendRecord,
  GiftIdea,
  PerPersonReminder,
  PreparationTask,
  SavedPhrase,
  ScratchpadNote,
  ThemeId,
  UserProfile,
} from '@/src/types';
import { showActiveBrowserNotification } from '@/src/utils/browserNotifications';
import { createId } from '@/src/utils/format';
import {
  getUnreadNotificationCount,
  reconcileNotifications,
} from '@/src/utils/reminders';
import {
  getActiveFriendCount,
  getUncelebratedBadges,
  markBadgesCelebrated,
  reconcileAchievements,
} from '@/src/utils/achievements';
import {
  applyAddGiftIdea,
  applyDeleteAnyGiftIdea,
  applyUpdateAnyGiftIdea,
  type SaveGiftInput,
  type UpdateGiftPatch,
} from '@/src/utils/gifts';
import {
  applyArchiveFriend,
  applyPermanentlyDeleteFriend,
  applyRestoreFriend,
} from '@/src/utils/budStash';
import { appendActivityEvent } from '@/src/utils/activity';
import { clearScratchpadDraft } from '@/src/utils/scratchpadDraft';
import type { ChecklistMilestoneRecord, UnlockedFriendBadge } from '@/src/types';

function appendBadgeUnlockEvents(
  current: ActivityEvent[],
  newlyUnlocked: UnlockedFriendBadge[],
  nowIso: string
): ActivityEvent[] {
  let next = current;
  for (const badge of newlyUnlocked) {
    next = appendActivityEvent(
      next,
      'badge_unlocked',
      `Unlocked badge: ${badge.name}`,
      badge.id,
      nowIso
    );
  }
  return next;
}

export function useBudDayStore() {
  const [database, setDatabase] = useState<BudDayDatabase>(() =>
    createEmptyDatabase()
  );
  const [hydrated, setHydrated] = useState(false);
  const [recentChecklistCompletions, setRecentChecklistCompletions] = useState<
    ChecklistMilestoneRecord[]
  >([]);
  const [recentUnlockedBadges, setRecentUnlockedBadges] = useState<
    UnlockedFriendBadge[]
  >([]);
  const hasHydratedRef = useRef(false);
  const seenChecklistIdsRef = useRef<Set<string>>(new Set());
  const seenBadgeIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    loadBudDayDatabase().then((loaded) => {
      if (cancelled) return;
      hasHydratedRef.current = true;
      const { notifications } = reconcileNotifications(
        loaded.friends,
        loaded.notifications,
        loaded.settings
      );
      const { nextState: achievements, changed: achChanged } =
        reconcileAchievements(loaded.friends, loaded.achievements);
      seenChecklistIdsRef.current = new Set(
        Object.keys(achievements.checklistHistory)
      );
      seenBadgeIdsRef.current = new Set(
        Object.keys(achievements.unlockedBadges)
      );
      const nextDb: BudDayDatabase =
        notifications !== loaded.notifications || achChanged
          ? { ...loaded, notifications, achievements }
          : loaded;
      setDatabase(nextDb);
      if (nextDb !== loaded) {
        void saveBudDayDatabase(nextDb);
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const newlyCompleted: ChecklistMilestoneRecord[] = [];
    for (const [id, record] of Object.entries(
      database.achievements.checklistHistory
    )) {
      if (!seenChecklistIdsRef.current.has(id)) {
        seenChecklistIdsRef.current.add(id);
        newlyCompleted.push(record);
      }
    }
    if (newlyCompleted.length > 0) {
      setRecentChecklistCompletions((prev) => [...prev, ...newlyCompleted]);
    }
  }, [hydrated, database.achievements.checklistHistory]);

  useEffect(() => {
    if (!hydrated) return;
    const newlyUnlocked: UnlockedFriendBadge[] = [];
    for (const [id, record] of Object.entries(
      database.achievements.unlockedBadges
    )) {
      if (!seenBadgeIdsRef.current.has(id)) {
        seenBadgeIdsRef.current.add(id);
        if (!record.celebrationShown) {
          newlyUnlocked.push(record);
        }
      }
    }
    if (newlyUnlocked.length > 0) {
      setRecentUnlockedBadges((prev) => [...prev, ...newlyUnlocked]);
    }
  }, [hydrated, database.achievements.unlockedBadges]);

  const persistUpdate = useCallback(
    (updater: (prev: BudDayDatabase) => BudDayDatabase) => {
      setDatabase((prev) => {
        const next = updater(prev);
        if (hasHydratedRef.current) {
          void saveBudDayDatabase(next);
        }
        return next;
      });
    },
    []
  );

  // Dispatch active-tab browser notifications for newly created due reminders (only when opted in)
  useEffect(() => {
    if (!hydrated || !database.settings.notificationsEnabled) return;
    const unsent = database.notifications.filter(
      (n) => !n.dismissed && !n.read && !n.browserSentAt
    );
    if (unsent.length === 0) return;

    const sentIds: string[] = [];
    for (const notif of unsent) {
      if (showActiveBrowserNotification(notif)) {
        sentIds.push(notif.id);
      }
    }
    if (sentIds.length > 0) {
      const sentSet = new Set(sentIds);
      const sentAt = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          sentSet.has(n.id) ? { ...n, browserSentAt: sentAt } : n
        ),
      }));
    }
  }, [hydrated, database.settings.notificationsEnabled, database.notifications, persistUpdate]);

  const setThemeSetting = useCallback(
    (theme: ThemeId) => {
      persistUpdate((prev) => ({
        ...prev,
        settings: { ...prev.settings, theme },
      }));
    },
    [persistUpdate]
  );

  const updateReminderSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      persistUpdate((prev) => {
        const nextSettings = { ...prev.settings, ...patch };
        const { notifications } = reconcileNotifications(
          prev.friends,
          prev.notifications,
          nextSettings
        );
        return {
          ...prev,
          settings: nextSettings,
          notifications,
        };
      });
    },
    [persistUpdate]
  );

  const markEntered = useCallback(() => {
    persistUpdate((prev) =>
      prev.settings.hasEnteredBefore
        ? prev
        : {
            ...prev,
            settings: { ...prev.settings, hasEnteredBefore: true },
          }
    );
  }, [persistUpdate]);

  const updateProfile = useCallback(
    (patch: {
      name?: string;
      birthday?: ExactBirthday | null;
      photoDataUrl?: string | null;
    }) => {
      persistUpdate((prev) => {
        const nextProfile: UserProfile = {
          ...prev.profile,
          ...(patch.name !== undefined ? { name: patch.name } : {}),
          ...(patch.birthday !== undefined ? { birthday: patch.birthday } : {}),
          ...(patch.photoDataUrl !== undefined
            ? { photoDataUrl: patch.photoDataUrl }
            : {}),
          updatedAt: new Date().toISOString(),
        };
        return { ...prev, profile: nextProfile };
      });
    },
    [persistUpdate]
  );

  const saveQuickScratchpadNote = useCallback(
    (content: string) => {
      persistUpdate((prev) => {
        const now = new Date().toISOString();
        const existingIndex = prev.scratchpadNotes.findIndex(
          (n) => n.id === 'quick_scratchpad_primary'
        );
        if (existingIndex === -1) {
          if (!content.trim()) return prev;
          const nextNote: ScratchpadNote = {
            id: 'quick_scratchpad_primary',
            content,
            category: 'thought',
            createdAt: now,
            updatedAt: now,
          };
          return {
            ...prev,
            scratchpadNotes: [nextNote, ...prev.scratchpadNotes],
          };
        }

        const updatedNotes = [...prev.scratchpadNotes];
        updatedNotes[existingIndex] = {
          ...updatedNotes[existingIndex],
          content,
          updatedAt: now,
        };
        return {
          ...prev,
          scratchpadNotes: updatedNotes,
        };
      });
    },
    [persistUpdate]
  );

  const quickScratchpadContent =
    database.scratchpadNotes.find((n) => n.id === 'quick_scratchpad_primary')
      ?.content ?? '';

  const getFriendById = useCallback(
    (id: string | null): FriendRecord | null => {
      if (!id) return null;
      return database.friends.find((f) => f.id === id) ?? null;
    },
    [database.friends]
  );

  const applyFriendsMutation = useCallback(
    (
      updater: (prevFriends: FriendRecord[]) => FriendRecord[],
      reconcileNotifs = true,
      activityFactory?: (
        prevFriends: FriendRecord[],
        nextFriends: FriendRecord[],
        activityLog: ActivityEvent[],
        nowIso: string
      ) => ActivityEvent[]
    ) => {
      const nowIso = new Date().toISOString();
      persistUpdate((prev) => {
        const friends = updater(prev.friends);
        const notifications = reconcileNotifs
          ? reconcileNotifications(friends, prev.notifications, prev.settings)
              .notifications
          : prev.notifications;
        const ach = reconcileAchievements(friends, prev.achievements);
        let activityLog = activityFactory
          ? activityFactory(prev.friends, friends, prev.activityLog, nowIso)
          : prev.activityLog;
        if (ach.newlyUnlockedBadges.length > 0) {
          activityLog = appendBadgeUnlockEvents(
            activityLog,
            ach.newlyUnlockedBadges,
            nowIso
          );
        }
        return {
          ...prev,
          friends,
          notifications,
          achievements: ach.nextState,
          activityLog,
        };
      });
    },
    [persistUpdate]
  );

  const addFriendRecord = useCallback(
    (input: Omit<FriendRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const record: FriendRecord = {
        ...input,
        id: createId('fr'),
        createdAt: now,
        updatedAt: now,
      };
      applyFriendsMutation(
        (prev) => [...prev, record],
        true,
        (_prevFriends, _nextFriends, activityLog) =>
          appendActivityEvent(
            activityLog,
            'friend_added',
            `Added ${record.name}`,
            record.id,
            now
          )
      );
      return record;
    },
    [applyFriendsMutation]
  );

  const updateFriendRecord = useCallback(
    (id: string, patch: Partial<Omit<FriendRecord, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      applyFriendsMutation(
        (prev) =>
          prev.map((friend) =>
            friend.id === id
              ? {
                  ...friend,
                  ...patch,
                  id: friend.id,
                  createdAt: friend.createdAt,
                  updatedAt: now,
                }
              : friend
          ),
        true
      );
    },
    [applyFriendsMutation]
  );

  // BUD-STASH archive, restore, and permanent delete (single source of truth)
  const archiveFriendRecord = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => {
        const target = prev.friends.find((f) => f.id === id);
        const { friends, notifications } = applyArchiveFriend(
          prev.friends,
          prev.notifications,
          id,
          now
        );
        const ach = reconcileAchievements(friends, prev.achievements);
        let activityLog = target
          ? appendActivityEvent(
              prev.activityLog,
              'friend_archived',
              `Moved ${target.name} to BUD-STASH`,
              id,
              now
            )
          : prev.activityLog;
        if (ach.newlyUnlockedBadges.length > 0) {
          activityLog = appendBadgeUnlockEvents(
            activityLog,
            ach.newlyUnlockedBadges,
            now
          );
        }
        return {
          ...prev,
          friends,
          notifications,
          achievements: ach.nextState,
          activityLog,
        };
      });
    },
    [persistUpdate]
  );

  // Route legacy soft-delete directly to BUD-STASH so removing a person never loses data
  const softDeleteFriendRecord = archiveFriendRecord;

  const restoreFriendRecord = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => {
        const target = prev.friends.find((f) => f.id === id);
        const { friends } = applyRestoreFriend(prev.friends, id, now);
        const { notifications } = reconcileNotifications(
          friends,
          prev.notifications,
          prev.settings
        );
        const ach = reconcileAchievements(friends, prev.achievements);
        let activityLog = target
          ? appendActivityEvent(
              prev.activityLog,
              'friend_restored',
              `Restored ${target.name} from BUD-STASH`,
              id,
              now
            )
          : prev.activityLog;
        if (ach.newlyUnlockedBadges.length > 0) {
          activityLog = appendBadgeUnlockEvents(
            activityLog,
            ach.newlyUnlockedBadges,
            now
          );
        }
        return {
          ...prev,
          friends,
          notifications,
          achievements: ach.nextState,
          activityLog,
        };
      });
    },
    [persistUpdate]
  );

  const permanentlyDeleteFriendRecord = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => {
        const next = applyPermanentlyDeleteFriend(
          prev.friends,
          prev.notifications,
          prev.scratchpadNotes,
          id
        );
        const ach = reconcileAchievements(next.friends, prev.achievements);
        const activityLog =
          ach.newlyUnlockedBadges.length > 0
            ? appendBadgeUnlockEvents(
                prev.activityLog,
                ach.newlyUnlockedBadges,
                now
              )
            : prev.activityLog;
        return {
          ...prev,
          friends: next.friends,
          notifications: next.notifications,
          scratchpadNotes: next.scratchpadNotes,
          achievements: ach.nextState,
          activityLog,
        };
      });
    },
    [persistUpdate]
  );

  const updateFriendReminder = useCallback(
    (friendId: string, reminder: PerPersonReminder) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => {
        const friends = prev.friends.map((f) =>
          f.id === friendId ? { ...f, reminder, updatedAt: now } : f
        );
        const { notifications } = reconcileNotifications(
          friends,
          prev.notifications,
          prev.settings
        );
        return { ...prev, friends, notifications };
      });
    },
    [persistUpdate]
  );

  const addGiftIdea = useCallback(
    (friendId: string, input: { title: string; note?: string }) => {
      const title = input.title.trim();
      if (!title) return;
      const now = new Date().toISOString();
      const idea: GiftIdea = {
        id: createId('gift'),
        title,
        note: input.note?.trim() || undefined,
        createdAt: now,
      };
      persistUpdate((prev) => ({
        ...prev,
        friends: prev.friends.map((friend) =>
          friend.id === friendId
            ? { ...friend, giftIdeas: [idea, ...friend.giftIdeas], updatedAt: now }
            : friend
        ),
        activityLog: appendActivityEvent(
          prev.activityLog,
          'gift_saved',
          `Saved gift idea: ${title}`,
          idea.id,
          now
        ),
      }));
    },
    [persistUpdate]
  );

  const updateGiftIdea = useCallback(
    (
      friendId: string,
      ideaId: string,
      patch: { title: string; note?: string }
    ) => {
      const title = patch.title.trim();
      if (!title) return;
      const now = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        friends: prev.friends.map((friend) =>
          friend.id === friendId
            ? {
                ...friend,
                giftIdeas: friend.giftIdeas.map((idea) =>
                  idea.id === ideaId
                    ? { ...idea, title, note: patch.note?.trim() || undefined }
                    : idea
                ),
                updatedAt: now,
              }
            : friend
        ),
      }));
    },
    [persistUpdate]
  );

  const deleteGiftIdea = useCallback(
    (friendId: string, ideaId: string) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        friends: prev.friends.map((friend) =>
          friend.id === friendId
            ? {
                ...friend,
                giftIdeas: friend.giftIdeas.filter((idea) => idea.id !== ideaId),
                updatedAt: now,
              }
            : friend
        ),
      }));
    },
    [persistUpdate]
  );

  // Shared Gift Finder & My Collection CRUD (single source of truth with profiles)
  const saveGiftIdea = useCallback(
    (input: SaveGiftInput) => {
      const cleanedTitle = input.title.trim();
      const now = new Date().toISOString();
      persistUpdate((prev) => {
        const next = applyAddGiftIdea(
          prev.friends,
          prev.unassignedGiftIdeas,
          input
        );
        return {
          ...prev,
          friends: next.friends,
          unassignedGiftIdeas: next.unassignedGiftIdeas,
          activityLog: cleanedTitle
            ? appendActivityEvent(
                prev.activityLog,
                'gift_saved',
                `Saved gift idea: ${cleanedTitle}`,
                undefined,
                now
              )
            : prev.activityLog,
        };
      });
    },
    [persistUpdate]
  );

  const updateAnyGiftIdea = useCallback(
    (ideaId: string, patch: UpdateGiftPatch) => {
      persistUpdate((prev) => {
        const next = applyUpdateAnyGiftIdea(
          prev.friends,
          prev.unassignedGiftIdeas,
          ideaId,
          patch
        );
        return {
          ...prev,
          friends: next.friends,
          unassignedGiftIdeas: next.unassignedGiftIdeas,
        };
      });
    },
    [persistUpdate]
  );

  const deleteAnyGiftIdea = useCallback(
    (ideaId: string) => {
      persistUpdate((prev) => {
        const next = applyDeleteAnyGiftIdea(
          prev.friends,
          prev.unassignedGiftIdeas,
          ideaId
        );
        return {
          ...prev,
          friends: next.friends,
          unassignedGiftIdeas: next.unassignedGiftIdeas,
        };
      });
    },
    [persistUpdate]
  );

  // Global Scratchpad Collection CRUD (shared database.scratchpadNotes)
  const addGlobalScratchpadNote = useCallback(
    (rawContent: string) => {
      const content = rawContent.trim();
      if (!content) return;
      const now = new Date().toISOString();
      const note: ScratchpadNote = {
        id: createId('note'),
        content,
        category: 'thought',
        createdAt: now,
        updatedAt: now,
      };
      persistUpdate((prev) => ({
        ...prev,
        scratchpadNotes: [note, ...prev.scratchpadNotes],
        activityLog: appendActivityEvent(
          prev.activityLog,
          'note_created',
          'Added a scratchpad note',
          note.id,
          now
        ),
      }));
    },
    [persistUpdate]
  );

  const updateGlobalScratchpadNote = useCallback(
    (noteId: string, rawContent: string) => {
      const content = rawContent.trim();
      if (!content) return;
      const now = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        scratchpadNotes: prev.scratchpadNotes.map((n) =>
          n.id === noteId ? { ...n, content, updatedAt: now } : n
        ),
      }));
    },
    [persistUpdate]
  );

  const deleteGlobalScratchpadNote = useCallback(
    (noteId: string) => {
      persistUpdate((prev) => ({
        ...prev,
        scratchpadNotes: prev.scratchpadNotes.filter((n) => n.id !== noteId),
      }));
    },
    [persistUpdate]
  );

  // Preparation checklist CRUD (persisted per friend ID)
  const addPreparationTask = useCallback(
    (friendId: string, rawTitle: string) => {
      const title = rawTitle.trim();
      if (!title) return;
      const now = new Date().toISOString();
      const task: PreparationTask = {
        id: createId('task'),
        title,
        completed: false,
        createdAt: now,
      };
      persistUpdate((prev) => {
        const friends = prev.friends.map((friend) =>
          friend.id === friendId
            ? {
                ...friend,
                preparationChecklist: [
                  ...(friend.preparationChecklist ?? []),
                  task,
                ],
                updatedAt: now,
              }
            : friend
        );
        const { notifications } = reconcileNotifications(
          friends,
          prev.notifications,
          prev.settings
        );
        return { ...prev, friends, notifications };
      });
    },
    [persistUpdate]
  );

  const togglePreparationTask = useCallback(
    (friendId: string, taskId: string) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        friends: prev.friends.map((friend) =>
          friend.id === friendId
            ? {
                ...friend,
                preparationChecklist: (friend.preparationChecklist ?? []).map(
                  (t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)
                ),
                updatedAt: now,
              }
            : friend
        ),
      }));
    },
    [persistUpdate]
  );

  const updatePreparationTask = useCallback(
    (friendId: string, taskId: string, rawTitle: string) => {
      const title = rawTitle.trim();
      if (!title) return;
      const now = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        friends: prev.friends.map((friend) =>
          friend.id === friendId
            ? {
                ...friend,
                preparationChecklist: (friend.preparationChecklist ?? []).map(
                  (t) => (t.id === taskId ? { ...t, title } : t)
                ),
                updatedAt: now,
              }
            : friend
        ),
      }));
    },
    [persistUpdate]
  );

  const deletePreparationTask = useCallback(
    (friendId: string, taskId: string) => {
      const now = new Date().toISOString();
      persistUpdate((prev) => ({
        ...prev,
        friends: prev.friends.map((friend) =>
          friend.id === friendId
            ? {
                ...friend,
                preparationChecklist: (
                  friend.preparationChecklist ?? []
                ).filter((t) => t.id !== taskId),
                updatedAt: now,
              }
            : friend
        ),
      }));
    },
    [persistUpdate]
  );

  // Notification actions
  const markNotificationRead = useCallback(
    (notificationId: string) => {
      persistUpdate((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      }));
    },
    [persistUpdate]
  );

  const markAllNotificationsRead = useCallback(() => {
    persistUpdate((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.dismissed ? n : { ...n, read: true }
      ),
    }));
  }, [persistUpdate]);

  const dismissNotification = useCallback(
    (notificationId: string) => {
      persistUpdate((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, dismissed: true, read: true } : n
        ),
      }));
    },
    [persistUpdate]
  );

  const clearAllNotifications = useCallback(() => {
    persistUpdate((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({
        ...n,
        dismissed: true,
        read: true,
      })),
    }));
  }, [persistUpdate]);

  const savePhrase = useCallback(
    (text: string, toneLabel: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      persistUpdate((prev) => {
        if (prev.savedPhrases.some((p) => p.text === cleaned)) return prev;
        const item: SavedPhrase = {
          id: createId('phr'),
          text: cleaned,
          toneLabel,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, savedPhrases: [item, ...prev.savedPhrases] };
      });
    },
    [persistUpdate]
  );

  const deleteSavedPhrase = useCallback(
    (id: string) => {
      persistUpdate((prev) => ({
        ...prev,
        savedPhrases: prev.savedPhrases.filter((p) => p.id !== id),
      }));
    },
    [persistUpdate]
  );

  const acknowledgeCelebrationBadges = useCallback(
    (badgeIds: string[]) => {
      if (badgeIds.length === 0) return;
      persistUpdate((prev) => ({
        ...prev,
        achievements: markBadgesCelebrated(prev.achievements, badgeIds),
      }));
    },
    [persistUpdate]
  );

  const clearChecklistCompletions = useCallback(() => {
    setRecentChecklistCompletions([]);
  }, []);

  const dismissRecentUnlockedBadge = useCallback(
    (badgeId: string) => {
      setRecentUnlockedBadges((prev) => prev.filter((b) => b.id !== badgeId));
      acknowledgeCelebrationBadges([badgeId]);
    },
    [acknowledgeCelebrationBadges]
  );

  // Step 7 Part 3: Reset preferences only (never deletes user data)
  const resetPreferences = useCallback(() => {
    cacheThemeLocally(DEFAULT_THEME_ID);
    persistUpdate((prev) => {
      const nextSettings: AppSettings = {
        ...createDefaultSettings(DEFAULT_THEME_ID),
        hasEnteredBefore: true,
      };
      const { notifications } = reconcileNotifications(
        prev.friends,
        prev.notifications,
        nextSettings
      );
      return {
        ...prev,
        settings: nextSettings,
        notifications,
      };
    });
  }, [persistUpdate]);

  // Step 7 Part 4: Replace or merge full database from backup
  const replaceEntireDatabase = useCallback(
    (nextDb: BudDayDatabase) => {
      const now = new Date().toISOString();
      const { notifications } = reconcileNotifications(
        nextDb.friends,
        nextDb.notifications,
        nextDb.settings
      );
      const ach = reconcileAchievements(nextDb.friends, nextDb.achievements);
      const activityLog =
        ach.newlyUnlockedBadges.length > 0
          ? appendBadgeUnlockEvents(
              nextDb.activityLog,
              ach.newlyUnlockedBadges,
              now
            )
          : nextDb.activityLog;
      const reconciled: BudDayDatabase = {
        ...nextDb,
        notifications,
        achievements: ach.nextState,
        activityLog,
      };
      seenChecklistIdsRef.current = new Set(
        Object.keys(reconciled.achievements.checklistHistory)
      );
      seenBadgeIdsRef.current = new Set(
        Object.keys(reconciled.achievements.unlockedBadges)
      );
      setRecentChecklistCompletions([]);
      setRecentUnlockedBadges([]);
      cacheThemeLocally(reconciled.settings.theme);
      setDatabase(reconciled);
      if (hasHydratedRef.current) {
        void saveBudDayDatabase(reconciled);
      }
    },
    []
  );

  // Step 7 Part 4: Commit text-imported birthdays cleanly
  const addImportedFriends = useCallback(
    (importedFriends: FriendRecord[]) => {
      if (importedFriends.length === 0) return;
      const now = new Date().toISOString();
      persistUpdate((prev) => {
        const friends = [...prev.friends, ...importedFriends];
        const { notifications } = reconcileNotifications(
          friends,
          prev.notifications,
          prev.settings
        );
        const ach = reconcileAchievements(friends, prev.achievements);
        const label =
          importedFriends.length === 1
            ? `Added ${importedFriends[0].name}`
            : `Imported ${importedFriends.length} birthdays`;
        let activityLog = appendActivityEvent(
          prev.activityLog,
          'friend_added',
          label,
          importedFriends.length === 1 ? importedFriends[0].id : undefined,
          now
        );
        if (ach.newlyUnlockedBadges.length > 0) {
          activityLog = appendBadgeUnlockEvents(
            activityLog,
            ach.newlyUnlockedBadges,
            now
          );
        }
        return {
          ...prev,
          friends,
          notifications,
          achievements: ach.nextState,
          activityLog,
        };
      });
    },
    [persistUpdate]
  );

  // Step 7 Part 4: Two-step confirmed full local erase
  const clearAllData = useCallback(() => {
    clearScratchpadDraft();
    cacheThemeLocally(DEFAULT_THEME_ID);
    const fresh = createEmptyDatabase(DEFAULT_THEME_ID);
    fresh.settings.hasEnteredBefore = true;
    seenChecklistIdsRef.current = new Set();
    seenBadgeIdsRef.current = new Set();
    setRecentChecklistCompletions([]);
    setRecentUnlockedBadges([]);
    setDatabase(fresh);
    if (hasHydratedRef.current) {
      void saveBudDayDatabase(fresh);
    }
  }, []);

  const unreadNotificationCount = getUnreadNotificationCount(
    database.notifications
  );
  const activeFriendCount = getActiveFriendCount(database.friends);
  const pendingCelebrationBadges = getUncelebratedBadges(database.achievements);

  return {
    database,
    hydrated,
    friends: database.friends,
    unassignedGiftIdeas: database.unassignedGiftIdeas,
    scratchpadNotes: database.scratchpadNotes,
    activityLog: database.activityLog,
    activeFriendCount,
    profile: database.profile,
    settings: database.settings,
    notifications: database.notifications,
    unreadNotificationCount,
    savedPhrases: database.savedPhrases,
    achievements: database.achievements,
    pendingCelebrationBadges,
    recentChecklistCompletions,
    recentUnlockedBadges,
    quickScratchpadContent,
    setThemeSetting,
    updateReminderSettings,
    resetPreferences,
    replaceEntireDatabase,
    addImportedFriends,
    clearAllData,
    markEntered,
    updateProfile,
    saveQuickScratchpadNote,
    getFriendById,
    addFriendRecord,
    updateFriendRecord,
    archiveFriendRecord,
    softDeleteFriendRecord,
    restoreFriendRecord,
    permanentlyDeleteFriendRecord,
    updateFriendReminder,
    addGiftIdea,
    updateGiftIdea,
    deleteGiftIdea,
    saveGiftIdea,
    updateAnyGiftIdea,
    deleteAnyGiftIdea,
    addGlobalScratchpadNote,
    updateGlobalScratchpadNote,
    deleteGlobalScratchpadNote,
    addPreparationTask,
    togglePreparationTask,
    updatePreparationTask,
    deletePreparationTask,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    clearAllNotifications,
    savePhrase,
    deleteSavedPhrase,
    acknowledgeCelebrationBadges,
    clearChecklistCompletions,
    dismissRecentUnlockedBadge,
  };
}
