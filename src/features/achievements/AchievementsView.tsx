import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import type {
  AchievementsState,
  ChecklistMilestoneRecord,
  FriendRecord,
  UnlockedFriendBadge,
} from '@/src/types';
import {
  buildChecklistCategories,
  getActiveFriendCount,
  getFriendBadgeCatalog,
  getNextFriendThreshold,
  type FriendBadgeDefinition,
} from '@/src/utils/achievements';
import { BadgeCelebrationOverlay } from './BadgeCelebrationOverlay';
import { BadgeDetailModal } from './BadgeDetailModal';
import { CoralBadgeArt } from './CoralBadgeArt';
import { CosmicBackdrop } from './CosmicBackdrop';
import { LittleThingsChecklistDrawer } from './LittleThingsChecklistDrawer';

interface AchievementsViewProps {
  friends: FriendRecord[];
  achievements: AchievementsState;
  pendingCelebrations: UnlockedFriendBadge[];
  recentChecklistCompletions: ChecklistMilestoneRecord[];
  topLeftSlot?: React.ReactNode;
  onAcknowledgeCelebrations: (badgeIds: string[]) => void;
  onDismissChecklistNotice: () => void;
  onBack: () => void;
}

export function AchievementsView({
  friends,
  achievements,
  pendingCelebrations,
  recentChecklistCompletions,
  topLeftSlot,
  onAcknowledgeCelebrations,
  onDismissChecklistNotice,
  onBack,
}: AchievementsViewProps) {
  const [selectedBadge, setSelectedBadge] =
    useState<FriendBadgeDefinition | null>(null);

  const activeCount = useMemo(() => getActiveFriendCount(friends), [friends]);

  const badgeCatalog = useMemo(
    () => getFriendBadgeCatalog(activeCount, achievements.unlockedBadges),
    [activeCount, achievements.unlockedBadges]
  );

  const earnedCount = useMemo(
    () => Object.keys(achievements.unlockedBadges).length,
    [achievements.unlockedBadges]
  );

  const nextThreshold = useMemo(
    () => getNextFriendThreshold(activeCount),
    [activeCount]
  );

  const nextMilestonePct = Math.min(
    100,
    Math.round((activeCount / nextThreshold) * 100)
  );

  const checklistCategories = useMemo(
    () => buildChecklistCategories(friends),
    [friends]
  );

  return (
    <div className="cosmic-universe relative min-h-[100svh] w-full overflow-x-hidden text-[var(--cs-text)]">
      <CosmicBackdrop />

      <div className="animate-unveil relative z-10 mx-auto w-full max-w-5xl px-4 pb-28 pt-safe sm:px-6 lg:px-10">
        {/* Top Navigation Row */}
        <div className="mb-8 flex items-center justify-between gap-3 pt-1">
          <div className="shrink-0">{topLeftSlot}</div>
          <button
            type="button"
            onClick={onBack}
            className="press-tactile inline-flex min-h-[42px] items-center gap-2 rounded-[10px] border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-[var(--cs-text-muted)] backdrop-blur-md hover:bg-white/[0.11] hover:text-[var(--cs-text)] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </button>
        </div>

        {/* TOP: Cosmic Introduction */}
        <header className="mb-10 max-w-2xl">
          <p className="font-hand text-2xl leading-none text-[var(--cs-coral-soft)]">
            your personal constellation
          </p>
          <h1 className="font-display mt-2 text-4xl font-medium tracking-[0.06em] uppercase text-[var(--cs-text)] sm:text-5xl">
            Achievements
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--cs-text-muted)] sm:text-base">
            Every connection counts. Every little thing remembered matters.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm tabular-nums text-[var(--cs-text-muted)]">
            <span>
              You’ve remembered{' '}
              <strong className="font-semibold text-[var(--cs-text)]">
                {activeCount}
              </strong>{' '}
              {activeCount === 1 ? 'person' : 'people'}.
            </span>
            <span aria-hidden="true" className="opacity-35">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[var(--cs-coral-soft)]">
                {earnedCount}
              </strong>{' '}
              {earnedCount === 1 ? 'badge' : 'badges'} earned
            </span>
          </div>
        </header>

        <div className="space-y-10">
          {/* SECTION 1: THE CORAL COLLECTION (Friend Milestone Badges) */}
          <section
            aria-labelledby="bd-milestones-title"
            className="rounded-[22px] border p-5 backdrop-blur-xl sm:p-7"
            style={{
              background: 'var(--cs-surface)',
              borderColor: 'var(--cs-border)',
              boxShadow: '0 22px 54px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div className="flex flex-col gap-4 border-b border-white/[0.09] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-lg">
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--cs-coral-soft)]">
                  The Coral Collection
                </p>
                <h2
                  id="bd-milestones-title"
                  className="font-display mt-1 text-2xl font-medium text-[var(--cs-text)] sm:text-3xl"
                >
                  Your Milestones
                </h2>
                <p className="mt-1 text-sm text-[var(--cs-text-muted)]">
                  Every person you remember brings you closer to another
                  milestone.
                </p>
              </div>

              {/* Next Milestone Progress */}
              <div className="w-full sm:max-w-[260px]">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-[var(--cs-text-subtle)]">
                    Next milestone
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--cs-coral-soft)]">
                    {activeCount} / {nextThreshold} friends
                  </span>
                </div>
                <div
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.09]"
                  role="progressbar"
                  aria-label="Progress to next friend milestone"
                  aria-valuenow={activeCount}
                  aria-valuemin={0}
                  aria-valuemax={nextThreshold}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${nextMilestonePct}%`,
                      background:
                        'linear-gradient(90deg, #d85a64 0%, #ff7f70 60%, #ffc0b5 100%)',
                      boxShadow: '0 0 12px rgba(255, 127, 112, 0.45)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Badge Grid: 2 columns mobile, 3 tablet, 4 desktop */}
            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {badgeCatalog.map((badge) => {
                const unlocked = achievements.unlockedBadges[badge.id];
                const isEarned = Boolean(unlocked);

                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setSelectedBadge(badge)}
                    aria-label={`${badge.name}, ${badge.threshold} friends, ${
                      isEarned ? 'earned' : 'locked'
                    }`}
                    className="press-tactile group relative flex flex-col items-center rounded-[16px] border px-3 py-5 text-center transition-all cursor-pointer"
                    style={{
                      background: isEarned
                        ? 'radial-gradient(circle at 50% 28%, rgba(255, 127, 112, 0.16) 0%, rgba(24, 30, 62, 0.72) 72%)'
                        : 'rgba(14, 20, 42, 0.48)',
                      borderColor: isEarned
                        ? 'var(--cs-border-coral)'
                        : 'rgba(164, 192, 245, 0.12)',
                      boxShadow: isEarned
                        ? '0 10px 28px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 198, 190, 0.16)'
                        : undefined,
                    }}
                  >
                    {!isEarned && (
                      <Lock
                        className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-[var(--cs-text-subtle)] opacity-70"
                        aria-hidden="true"
                      />
                    )}

                    <div className="transition-transform duration-200 group-hover:scale-[1.05]">
                      <CoralBadgeArt
                        threshold={badge.threshold}
                        earned={isEarned}
                        size="md"
                      />
                    </div>

                    <h3
                      className={`font-display mt-3 text-[15px] font-medium leading-snug ${
                        isEarned
                          ? 'text-[var(--cs-text)]'
                          : 'text-[var(--cs-text-muted)] opacity-80'
                      }`}
                    >
                      {badge.name}
                    </h3>

                    <p
                      className={`mt-1 text-xs tabular-nums ${
                        isEarned
                          ? 'font-medium text-[var(--cs-coral-soft)]'
                          : 'text-[var(--cs-text-subtle)]'
                      }`}
                    >
                      {badge.threshold}{' '}
                      {badge.threshold === 1 ? 'friend' : 'friends'}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 2: THE CHECKLIST DRAWER (Distinct, Badge-Free System) */}
          <LittleThingsChecklistDrawer
            categories={checklistCategories}
            recentCompletions={recentChecklistCompletions}
            onDismissCompletionNotice={onDismissChecklistNotice}
          />
        </div>
      </div>

      {/* Badge Detail Modal */}
      <BadgeDetailModal
        badge={selectedBadge}
        unlockedRecord={
          selectedBadge
            ? achievements.unlockedBadges[selectedBadge.id] ?? null
            : null
        }
        activeCount={activeCount}
        onClose={() => setSelectedBadge(null)}
      />

      {/* One-time Milestone Unlock Celebration */}
      <BadgeCelebrationOverlay
        badges={pendingCelebrations}
        onAcknowledge={onAcknowledgeCelebrations}
      />
    </div>
  );
}
