import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AchievementCelebrationOverlay,
  type AchievementToastItem,
} from '@/src/components/AchievementCelebrationOverlay';
import { ToastBanner } from '@/src/components/ToastBanner';
import { AchievementsView } from '@/src/features/achievements/AchievementsView';
import { DataBackupView } from '@/src/features/backup/DataBackupView';
import { BudStashView } from '@/src/features/budstash/BudStashView';
import { BirthdayCalendarView } from '@/src/features/calendar/BirthdayCalendarView';
import { HomeDashboard } from '@/src/features/dashboard/HomeDashboard';
import { FriendFormView } from '@/src/features/friends/FriendFormView';
import { FriendProfileView } from '@/src/features/friends/FriendProfileView';
import { GiftFinderView } from '@/src/features/gifts/GiftFinderView';
import { MyBudDayView } from '@/src/features/mybudday/MyBudDayView';
import { DrawerHandle } from '@/src/features/navigation/DrawerHandle';
import { NavigationDrawer } from '@/src/features/navigation/NavigationDrawer';
import { NotificationsView } from '@/src/features/notifications/NotificationsView';
import { MyProfileView } from '@/src/features/profile/MyProfileView';
import { RemindersView } from '@/src/features/reminders/RemindersView';
import { FloatingScratchpad } from '@/src/features/scratchpad/FloatingScratchpad';
import { SettingsView } from '@/src/features/settings/SettingsView';
import { ThemeProvider } from '@/src/features/themes/ThemeContext';
import { WelcomeScreen } from '@/src/features/welcome/WelcomeScreen';
import { WishingCornerView } from '@/src/features/wishing/WishingCornerView';
import { useBudDayStore } from '@/src/hooks/useBudDayStore';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import type { FriendRecord, NavigationRoute } from '@/src/types';
import { isFriendArchived } from '@/src/utils/budStash';

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AppShell() {
  const store = useBudDayStore();
  const prefersReducedMotion = useReducedMotion();

  const [hasEntered, setHasEntered] = useState(false);
  const [isExitingWelcome, setIsExitingWelcome] = useState(false);
  const [activeRoute, setActiveRoute] = useState<NavigationRoute>('dashboard');
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [editingFriendId, setEditingFriendId] = useState<string | null>(null);
  const [scrollToChecklist, setScrollToChecklist] = useState(false);
  const [openGiftCollectionOnEnter, setOpenGiftCollectionOnEnter] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      setToast({ message, actionLabel, onAction });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const activeCelebrationItem = useMemo<AchievementToastItem | null>(() => {
    const nextBadge = store.recentUnlockedBadges[0];
    if (nextBadge) {
      return {
        id: nextBadge.id,
        name: nextBadge.name,
        subtitle: "You've reached a new milestone!",
      };
    }
    const nextCheck = store.recentChecklistCompletions[0];
    if (nextCheck) {
      const label =
        nextCheck.categoryId === 'exact_birthdays'
          ? `Exact Birthdays (${nextCheck.threshold})`
          : nextCheck.categoryId === 'personal_notes'
            ? `Personal Notes (${nextCheck.threshold})`
            : `Personal Details (${nextCheck.threshold})`;
      return {
        id: nextCheck.id,
        name: label,
        subtitle: "You've reached a new milestone!",
      };
    }
    return null;
  }, [store.recentUnlockedBadges, store.recentChecklistCompletions]);

  const dismissCelebration = useCallback(() => {
    const nextBadge = store.recentUnlockedBadges[0];
    if (nextBadge) {
      store.dismissRecentUnlockedBadge(nextBadge.id);
      return;
    }
    if (store.recentChecklistCompletions.length > 0) {
      store.clearChecklistCompletions();
    }
  }, [store]);

  const handleViewAchievementsFromCelebration = useCallback(() => {
    dismissCelebration();
    setActiveRoute('achievements');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [dismissCelebration]);

  const handleEnter = useCallback(() => {
    store.markEntered();
    if (prefersReducedMotion) {
      setHasEntered(true);
      return;
    }
    setIsExitingWelcome(true);
    const delay = store.settings.hasEnteredBefore ? 180 : 260;
    window.setTimeout(() => {
      setHasEntered(true);
      setIsExitingWelcome(false);
    }, delay);
  }, [prefersReducedMotion, store]);

  const navigateTo = useCallback((route: NavigationRoute) => {
    const resolvedRoute: NavigationRoute =
      route === 'rewards' ? 'achievements' : route;
    if (resolvedRoute !== 'add-friend') {
      setEditingFriendId(null);
    }
    if (resolvedRoute !== 'friend-profile') {
      setScrollToChecklist(false);
    }
    setActiveRoute(resolvedRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openAddFriend = useCallback(() => {
    setEditingFriendId(null);
    setScrollToChecklist(false);
    setActiveRoute('add-friend');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openEditFriend = useCallback((friendId: string) => {
    setEditingFriendId(friendId);
    setScrollToChecklist(false);
    setActiveRoute('add-friend');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openFriendProfile = useCallback((friendId: string) => {
    setEditingFriendId(null);
    setScrollToChecklist(false);
    setSelectedFriendId(friendId);
    setActiveRoute('friend-profile');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openFriendChecklist = useCallback((friendId: string) => {
    setEditingFriendId(null);
    setSelectedFriendId(friendId);
    setScrollToChecklist(true);
    setActiveRoute('friend-profile');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openWishingCorner = useCallback((friendId: string) => {
    setEditingFriendId(null);
    setScrollToChecklist(false);
    setSelectedFriendId(friendId);
    setActiveRoute('wishing-corner');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openFullGiftCollection = useCallback(() => {
    setOpenGiftCollectionOnEnter(true);
    setActiveRoute('gift-finder');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const clearGiftCollectionTrigger = useCallback(() => {
    setOpenGiftCollectionOnEnter(false);
  }, []);

  const handleSaveNewFriend = useCallback(
    (data: Omit<FriendRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const created = store.addFriendRecord(data);
      showToast('Added to your BUD-DAY collection.');
      setSelectedFriendId(created.id);
      setEditingFriendId(null);
      setActiveRoute('dashboard');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return created;
    },
    [store, showToast]
  );

  const handleSaveEditedFriend = useCallback(
    (
      id: string,
      patch: Partial<Omit<FriendRecord, 'id' | 'createdAt'>>
    ) => {
      store.updateFriendRecord(id, patch);
      showToast('Changes saved.');
      setEditingFriendId(null);
      setSelectedFriendId(id);
      setActiveRoute('friend-profile');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [store, showToast]
  );

  const handleMoveToBudStash = useCallback(
    (friendId: string) => {
      store.archiveFriendRecord(friendId);
      setSelectedFriendId(null);
      setEditingFriendId(null);
      setActiveRoute('dashboard');
      window.scrollTo({ top: 0, behavior: 'auto' });
      showToast('Moved to BUD-STASH.', 'Undo', () => {
        store.restoreFriendRecord(friendId);
        showToast('Restored to your active list.');
      });
    },
    [store, showToast]
  );

  const handleRestoreFromBudStash = useCallback(
    (friendId: string) => {
      store.restoreFriendRecord(friendId);
      showToast('Restored to your active list.');
      if (activeRoute === 'friend-profile' && selectedFriendId === friendId) {
        setActiveRoute('bud-stash');
        setSelectedFriendId(null);
      }
    },
    [store, showToast, activeRoute, selectedFriendId]
  );

  const handlePermanentlyDeleteFriend = useCallback(
    (friendId: string) => {
      store.permanentlyDeleteFriendRecord(friendId);
      showToast('Permanently removed from BUD-STASH.');
      if (activeRoute === 'friend-profile' && selectedFriendId === friendId) {
        setActiveRoute('bud-stash');
        setSelectedFriendId(null);
      }
    },
    [store, showToast, activeRoute, selectedFriendId]
  );

  const handleResetPreferences = useCallback(() => {
    store.resetPreferences();
    showToast('Preferences reset. Your saved data is safe.');
  }, [store, showToast]);

  const handleReplaceDatabase = useCallback(
    (nextDb: typeof store.database, message: string) => {
      store.replaceEntireDatabase(nextDb);
      showToast(message);
    },
    [store, showToast]
  );

  const handleAddImportedFriends = useCallback(
    (friends: FriendRecord[]) => {
      store.addImportedFriends(friends);
      showToast(
        `Imported ${friends.length} ${friends.length === 1 ? 'birthday' : 'birthdays'}.`
      );
    },
    [store, showToast]
  );

  const handleClearAllData = useCallback(() => {
    store.clearAllData();
    setSelectedFriendId(null);
    setEditingFriendId(null);
    setActiveRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('All BUD-DAY data cleared.');
  }, [store, showToast]);

  // Apply app-level reduced motion override
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-reduce-motion',
      store.settings.reducedMotionPreference === 'reduce' ? 'true' : 'false'
    );
  }, [store.settings.reducedMotionPreference]);

  // Close drawer when active route changes
  useEffect(() => {
    setDrawerOpen(false);
  }, [activeRoute]);

  const clearChecklistScroll = useCallback(() => {
    setScrollToChecklist(false);
  }, []);

  const renderDrawerBar = () => (
    <div className="mx-auto w-full max-w-6xl px-4 pt-safe sm:px-6 lg:px-10">
      <div className="pt-1">
        <DrawerHandle
          isOpen={drawerOpen}
          unreadCount={store.unreadNotificationCount}
          onClick={() => setDrawerOpen((prev) => !prev)}
        />
      </div>
    </div>
  );

  const renderActiveView = () => {
    switch (activeRoute) {
      case 'dashboard':
        return (
          <HomeDashboard
            key={`${store.settings.defaultSortBy}-${store.settings.defaultDashboardPeriod}`}
            friends={store.friends}
            userBirthday={store.profile.birthday}
            defaultSortBy={store.settings.defaultSortBy}
            defaultPeriod={store.settings.defaultDashboardPeriod}
            topLeftSlot={
              <DrawerHandle
                isOpen={drawerOpen}
                unreadCount={store.unreadNotificationCount}
                onClick={() => setDrawerOpen((prev) => !prev)}
              />
            }
            onOpenProfile={() => navigateTo('my-profile')}
            onOpenFriend={openFriendProfile}
            onOpenWishingCorner={openWishingCorner}
            onOpenChecklist={openFriendChecklist}
            onAddFriend={openAddFriend}
          />
        );

      case 'achievements':
      case 'rewards':
        return (
          <AchievementsView
            friends={store.friends}
            achievements={store.achievements}
            pendingCelebrations={store.pendingCelebrationBadges}
            recentChecklistCompletions={store.recentChecklistCompletions}
            topLeftSlot={
              <DrawerHandle
                isOpen={drawerOpen}
                unreadCount={store.unreadNotificationCount}
                variant="cosmic"
                onClick={() => setDrawerOpen((prev) => !prev)}
              />
            }
            onAcknowledgeCelebrations={store.acknowledgeCelebrationBadges}
            onDismissChecklistNotice={store.clearChecklistCompletions}
            onBack={() => navigateTo('dashboard')}
          />
        );

      case 'bud-stash':
        return (
          <>
            {renderDrawerBar()}
            <BudStashView
              friends={store.friends}
              onBack={() => navigateTo('dashboard')}
              onOpenArchivedFriend={openFriendProfile}
              onRestoreFriend={handleRestoreFromBudStash}
              onPermanentlyDeleteFriend={handlePermanentlyDeleteFriend}
            />
          </>
        );

      case 'notifications':
        return (
          <>
            {renderDrawerBar()}
            <NotificationsView
              notifications={store.notifications}
              onBack={() => navigateTo('dashboard')}
              onMarkRead={store.markNotificationRead}
              onMarkAllRead={store.markAllNotificationsRead}
              onDismiss={store.dismissNotification}
              onClearAll={store.clearAllNotifications}
              onOpenFriend={openFriendProfile}
              onOpenChecklist={openFriendChecklist}
              onOpenSettings={() => navigateTo('reminders')}
            />
          </>
        );

      case 'reminders':
        return (
          <>
            {renderDrawerBar()}
            <RemindersView
              settings={store.settings}
              unreadCount={store.unreadNotificationCount}
              onUpdateSettings={store.updateReminderSettings}
              onOpenNotifications={() => navigateTo('notifications')}
              onBack={() => navigateTo('dashboard')}
            />
          </>
        );

      case 'wishing-corner':
        return (
          <>
            {renderDrawerBar()}
            <WishingCornerView
              friend={store.getFriendById(selectedFriendId)}
              savedPhrases={store.savedPhrases}
              onSavePhrase={store.savePhrase}
              onDeletePhrase={store.deleteSavedPhrase}
              onBack={() =>
                selectedFriendId
                  ? openFriendProfile(selectedFriendId)
                  : navigateTo('dashboard')
              }
            />
          </>
        );

      case 'gift-finder':
        return (
          <>
            {renderDrawerBar()}
            <GiftFinderView
              friends={store.friends}
              unassignedGiftIdeas={store.unassignedGiftIdeas}
              scratchpadNotes={store.scratchpadNotes}
              preferredPlatforms={store.settings.preferredShoppingPlatforms}
              initialCollectionOpen={openGiftCollectionOnEnter}
              onCollectionOpened={clearGiftCollectionTrigger}
              onSaveGiftIdea={store.saveGiftIdea}
              onUpdateAnyGiftIdea={store.updateAnyGiftIdea}
              onDeleteAnyGiftIdea={store.deleteAnyGiftIdea}
              onAddGlobalNote={store.addGlobalScratchpadNote}
              onUpdateGlobalNote={store.updateGlobalScratchpadNote}
              onDeleteGlobalNote={store.deleteGlobalScratchpadNote}
              onBack={() => navigateTo('dashboard')}
            />
          </>
        );

      case 'settings':
        return (
          <>
            {renderDrawerBar()}
            <SettingsView
              settings={store.settings}
              profile={store.profile}
              unreadCount={store.unreadNotificationCount}
              onUpdateSettings={store.updateReminderSettings}
              onResetPreferences={handleResetPreferences}
              onOpenProfile={() => navigateTo('my-profile')}
              onOpenNotifications={() => navigateTo('notifications')}
              onBack={() => navigateTo('dashboard')}
            />
          </>
        );

      case 'data-backup':
        return (
          <>
            {renderDrawerBar()}
            <DataBackupView
              database={store.database}
              onReplaceDatabase={handleReplaceDatabase}
              onAddImportedFriends={handleAddImportedFriends}
              onClearAllData={handleClearAllData}
              onBack={() => navigateTo('dashboard')}
            />
          </>
        );

      case 'my-bud-day':
        return (
          <>
            {renderDrawerBar()}
            <MyBudDayView
              profile={store.profile}
              friends={store.friends}
              unassignedGiftIdeas={store.unassignedGiftIdeas}
              scratchpadNotes={store.scratchpadNotes}
              achievements={store.achievements}
              activityLog={store.activityLog}
              onBack={() => navigateTo('dashboard')}
              onOpenProfile={() => navigateTo('my-profile')}
              onOpenCalendar={() => navigateTo('birthday-calendar')}
              onOpenAchievements={() => navigateTo('achievements')}
              onOpenGiftFinder={() => navigateTo('gift-finder')}
              onOpenGiftCollection={openFullGiftCollection}
              onOpenFriend={openFriendProfile}
            />
          </>
        );

      case 'my-profile':
        return (
          <>
            {renderDrawerBar()}
            <MyProfileView
              profile={store.profile}
              onSaveProfile={store.updateProfile}
              onSavedToast={(msg) => showToast(msg)}
              onBack={() => navigateTo('dashboard')}
            />
          </>
        );

      case 'add-friend': {
        const editingFriend = store.getFriendById(editingFriendId);
        return (
          <>
            {renderDrawerBar()}
            <FriendFormView
              key={editingFriend ? `edit-${editingFriend.id}` : 'create-new'}
              existingFriends={store.friends}
              editingFriend={editingFriend}
              defaultReminderDays={store.settings.defaultReminderDays}
              onSaveNew={handleSaveNewFriend}
              onSaveEdit={handleSaveEditedFriend}
              onReviewDuplicate={openFriendProfile}
              onCancel={() =>
                editingFriend
                  ? openFriendProfile(editingFriend.id)
                  : navigateTo('dashboard')
              }
            />
          </>
        );
      }

      case 'birthday-calendar':
        return (
          <>
            {renderDrawerBar()}
            <BirthdayCalendarView
              friends={store.friends}
              onBack={() => navigateTo('dashboard')}
              onOpenFriend={openFriendProfile}
              onAddFriend={openAddFriend}
            />
          </>
        );

      case 'friend-profile': {
        const selectedFriend = store.getFriendById(selectedFriendId);
        const archivedView = isFriendArchived(selectedFriend);
        return (
          <>
            {renderDrawerBar()}
            <FriendProfileView
              friend={selectedFriend}
              globalSettings={store.settings}
              scrollToChecklist={scrollToChecklist}
              onChecklistScrolled={clearChecklistScroll}
              onBack={() => navigateTo(archivedView ? 'bud-stash' : 'dashboard')}
              onEdit={openEditFriend}
              onOpenWishingCorner={openWishingCorner}
              onMoveToBudStash={handleMoveToBudStash}
              onRestoreFromBudStash={handleRestoreFromBudStash}
              onPermanentlyDelete={handlePermanentlyDeleteFriend}
              onChangeReminder={store.updateFriendReminder}
              onAddGiftIdea={store.addGiftIdea}
              onUpdateGiftIdea={store.updateGiftIdea}
              onDeleteGiftIdea={store.deleteGiftIdea}
              onAddPreparationTask={store.addPreparationTask}
              onTogglePreparationTask={store.togglePreparationTask}
              onUpdatePreparationTask={store.updatePreparationTask}
              onDeletePreparationTask={store.deletePreparationTask}
            />
          </>
        );
      }

      default:
        return (
          <HomeDashboard
            key={`${store.settings.defaultSortBy}-${store.settings.defaultDashboardPeriod}`}
            friends={store.friends}
            userBirthday={store.profile.birthday}
            defaultSortBy={store.settings.defaultSortBy}
            defaultPeriod={store.settings.defaultDashboardPeriod}
            topLeftSlot={
              <DrawerHandle
                isOpen={drawerOpen}
                unreadCount={store.unreadNotificationCount}
                onClick={() => setDrawerOpen((prev) => !prev)}
              />
            }
            onOpenProfile={() => navigateTo('my-profile')}
            onOpenFriend={openFriendProfile}
            onOpenWishingCorner={openWishingCorner}
            onOpenChecklist={openFriendChecklist}
            onAddFriend={openAddFriend}
          />
        );
    }
  };

  return (
    <ThemeProvider
      initialTheme={store.hydrated ? store.settings.theme : undefined}
      onThemeChange={store.setThemeSetting}
    >
      {/* Subtle global stationery paper grain overlay (zero pointer interference) */}
      <div className="paper-grain" aria-hidden="true" />

      {!hasEntered ? (
        <WelcomeScreen isExiting={isExitingWelcome} onEnter={handleEnter} />
      ) : (
        <div className="paper-canvas min-h-[100svh] w-full">
          <main className="w-full">{renderActiveView()}</main>

          <NavigationDrawer
            isOpen={drawerOpen}
            activeRoute={activeRoute}
            unreadCount={store.unreadNotificationCount}
            onSelectRoute={navigateTo}
            onClose={() => setDrawerOpen(false)}
          />

          <FloatingScratchpad
            notes={store.scratchpadNotes}
            friends={store.friends}
            onAddNote={store.addGlobalScratchpadNote}
            onUpdateNote={store.updateGlobalScratchpadNote}
            onDeleteNote={store.deleteGlobalScratchpadNote}
            onSaveGiftIdea={store.saveGiftIdea}
            onOpenFullCollection={openFullGiftCollection}
          />

          <ToastBanner
            message={toast?.message ?? null}
            actionLabel={toast?.actionLabel}
            onAction={toast?.onAction}
            onDismiss={dismissToast}
          />

          <AchievementCelebrationOverlay
            item={activeCelebrationItem}
            reduceMotionSetting={
              store.settings.reducedMotionPreference === 'reduce'
            }
            onViewAchievements={handleViewAchievementsFromCelebration}
            onDismiss={dismissCelebration}
          />
        </div>
      )}
    </ThemeProvider>
  );
}
