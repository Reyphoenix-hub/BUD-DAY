import React, { useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { BotanicalEdgeDecor } from '@/src/components/BotanicalEdgeDecor';
import { FriendList } from '@/src/features/friends/FriendList';
import type {
  BirthdayPeriodFilter,
  ExactBirthday,
  FriendFilterState,
  FriendRecord,
  FriendSortOption,
} from '@/src/types';
import {
  extractAvailableRelationships,
  extractAvailableTags,
  filterAndSortFriends,
  getNextBirthdaySpotlightGroup,
  getPeriodCounts,
} from '@/src/utils/search';
import { BirthdayStatusTabs } from './BirthdayStatusTabs';
import { FriendSearchBar } from './FriendSearchBar';
import { NextBirthdaySpotlight } from './NextBirthdaySpotlight';
import { PersonalCountdown } from './PersonalCountdown';
import { SortFilterBar } from './SortFilterBar';

interface HomeDashboardProps {
  friends: FriendRecord[];
  userBirthday: ExactBirthday | null;
  defaultSortBy?: FriendSortOption;
  defaultPeriod?: BirthdayPeriodFilter;
  topLeftSlot?: React.ReactNode;
  onOpenProfile: () => void;
  onOpenFriend: (friendId: string) => void;
  onOpenWishingCorner?: (friendId: string) => void;
  onOpenChecklist?: (friendId: string) => void;
  onAddFriend: () => void;
}

/**
 * Primary Home Dashboard — NO BUD-DAY logo on this screen.
 * Mobile-first vertical flow expanding into an editorial asymmetric scrapbook spread on desktop.
 */
export function HomeDashboard({
  friends,
  userBirthday,
  defaultSortBy = 'soonest',
  defaultPeriod = 'all',
  topLeftSlot,
  onOpenProfile,
  onOpenFriend,
  onOpenWishingCorner,
  onOpenChecklist,
  onAddFriend,
}: HomeDashboardProps) {
  const [filters, setFilters] = useState<FriendFilterState>({
    query: '',
    period: defaultPeriod,
    relationship: null,
    tag: null,
    sortBy: defaultSortBy,
  });

  const referenceDate = useMemo(() => new Date(), []);

  const activeFriendsCount = useMemo(
    () => friends.filter((f) => !f.archivedAt && !f.deletedAt).length,
    [friends]
  );

  const periodCounts = useMemo(
    () => getPeriodCounts(friends, referenceDate),
    [friends, referenceDate]
  );

  const spotlightGroup = useMemo(
    () => getNextBirthdaySpotlightGroup(friends, referenceDate),
    [friends, referenceDate]
  );

  const filteredFriends = useMemo(
    () => filterAndSortFriends(friends, filters, referenceDate),
    [friends, filters, referenceDate]
  );

  const availableRelationships = useMemo(
    () => extractAvailableRelationships(friends),
    [friends]
  );

  const availableTags = useMemo(
    () => extractAvailableTags(friends),
    [friends]
  );

  const hasActiveFilters = Boolean(
    filters.query.trim() ||
      filters.period !== 'all' ||
      filters.relationship ||
      filters.tag
  );

  const resetFilters = () => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      period: 'all',
      relationship: null,
      tag: null,
    }));
  };

  return (
    <div className="animate-unveil mx-auto w-full max-w-6xl px-4 pb-28 pt-safe sm:px-6 lg:px-10">
      {/* Top row: Drawer handle on left, Personal Birthday Countdown on right (zero BUD-DAY logo) */}
      <header className="mb-6 flex items-start justify-between gap-3 pt-1 sm:mb-8">
        <div className="shrink-0">{topLeftSlot}</div>
        <PersonalCountdown
          birthday={userBirthday}
          onOpenProfile={onOpenProfile}
        />
      </header>

      {/* Editorial asymmetric grid: Spotlight column + People stream */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Left/Top column: Next Birthday Spotlight + Add Friend entry */}
        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-6">
          <NextBirthdaySpotlight
            spotlightGroup={spotlightGroup}
            onOpenFriend={onOpenFriend}
            onOpenWishingCorner={onOpenWishingCorner}
            onOpenChecklist={onOpenChecklist}
            onAddFriend={onAddFriend}
          />

          {/* Always-visible, easy-to-tap Add Friend action */}
          {spotlightGroup.length > 0 && (
            <button
              type="button"
              onClick={onAddFriend}
              className="press-tactile flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--bd-btn-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Friend</span>
            </button>
          )}
        </div>

        {/* Right/Bottom column: Timeframe selectors, Search, Sorting, and Friend Cards */}
        <section
          className="relative space-y-4 lg:col-span-7"
          aria-label="People and upcoming birthdays"
        >
          <BotanicalEdgeDecor />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-[26px]">
              People to remember
            </h1>

            <button
              type="button"
              onClick={onAddFriend}
              className="press-tactile inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap shrink-0 cursor-pointer lg:hidden"
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Friend</span>
            </button>
          </div>

          <div className="relative z-10 space-y-4">
            <BirthdayStatusTabs
              value={filters.period}
              counts={periodCounts}
              onChange={(period: BirthdayPeriodFilter) =>
                setFilters((prev) => ({ ...prev, period }))
              }
            />

            <div className="flex items-center gap-2.5">
              <FriendSearchBar
                value={filters.query}
                onChange={(query) =>
                  setFilters((prev) => ({ ...prev, query }))
                }
              />
            </div>

            <SortFilterBar
              sortBy={filters.sortBy}
              onSortChange={(sortBy: FriendSortOption) =>
                setFilters((prev) => ({ ...prev, sortBy }))
              }
              period={filters.period}
              onPeriodChange={(period: BirthdayPeriodFilter) =>
                setFilters((prev) => ({ ...prev, period }))
              }
              availableRelationships={availableRelationships}
              selectedRelationship={filters.relationship}
              onRelationshipChange={(relationship) =>
                setFilters((prev) => ({ ...prev, relationship }))
              }
              availableTags={availableTags}
              selectedTag={filters.tag}
              onTagChange={(tag) => setFilters((prev) => ({ ...prev, tag }))}
              hasActiveFilters={hasActiveFilters}
              onClearAllFilters={resetFilters}
            />

            <div className="pt-1">
              <FriendList
                entries={filteredFriends}
                totalCount={activeFriendsCount}
                period={filters.period}
                query={filters.query}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onSelectFriend={onOpenFriend}
                onAddFriend={onAddFriend}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
