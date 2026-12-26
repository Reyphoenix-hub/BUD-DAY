import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Cake,
  CalendarDays,
  Gift,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import { WashiTape } from '@/src/components/ScrapbookDecor';
import type {
  AchievementsState,
  ActivityEvent,
  FriendRecord,
  GiftIdea,
  ScratchpadNote,
  UserProfile,
} from '@/src/types';
import {
  buildChecklistCategories,
  getActiveFriendCount,
  getNextFriendThreshold,
} from '@/src/utils/achievements';
import { formatActivityTimestamp } from '@/src/utils/activity';
import {
  computeBirthdayMeta,
  formatDaysRemainingLabel,
} from '@/src/utils/birthday';
import {
  buildGiftCollectionSnapshot,
  getRecentGiftEntries,
  getVisibleScratchpadNotes,
} from '@/src/utils/gifts';
import {
  getNextBirthdaySpotlightGroup,
  getPeriodCounts,
} from '@/src/utils/search';

interface MyBudDayViewProps {
  profile: UserProfile;
  friends: FriendRecord[];
  unassignedGiftIdeas: GiftIdea[];
  scratchpadNotes: ScratchpadNote[];
  achievements: AchievementsState;
  activityLog: ActivityEvent[];
  onBack: () => void;
  onOpenProfile: () => void;
  onOpenCalendar: () => void;
  onOpenAchievements: () => void;
  onOpenGiftFinder: () => void;
  onOpenGiftCollection: () => void;
  onOpenFriend: (friendId: string) => void;
}

/**
 * My BUD-DAY: The user's personal overview bringing together their own birthday,
 * active connections, upcoming dates, achievements, saved gift ideas, and real activity.
 * Strictly reuses existing single-source-of-truth data and calculations.
 */
export function MyBudDayView({
  profile,
  friends,
  unassignedGiftIdeas,
  scratchpadNotes,
  achievements,
  activityLog,
  onBack,
  onOpenProfile,
  onOpenCalendar,
  onOpenAchievements,
  onOpenGiftFinder,
  onOpenGiftCollection,
  onOpenFriend,
}: MyBudDayViewProps) {
  const referenceDate = useMemo(() => new Date(), []);

  const profileMeta = useMemo(
    () => (profile.birthday ? computeBirthdayMeta(profile.birthday, referenceDate) : null),
    [profile.birthday, referenceDate]
  );

  const activeCount = useMemo(() => getActiveFriendCount(friends), [friends]);
  const periodCounts = useMemo(
    () => getPeriodCounts(friends, referenceDate),
    [friends, referenceDate]
  );
  const spotlightGroup = useMemo(
    () => getNextBirthdaySpotlightGroup(friends, referenceDate),
    [friends, referenceDate]
  );

  // Achievements summary (exact Step 5 logic)
  const badgesEarned = Object.keys(achievements.unlockedBadges).length;
  const nextMilestone = getNextFriendThreshold(activeCount);
  const milestonePercent = Math.min(100, Math.round((activeCount / nextMilestone) * 100));
  const checklistCategories = useMemo(
    () => buildChecklistCategories(friends),
    [friends]
  );

  // Gift & scratchpad summaries (exact Step 6 data)
  const giftSnapshot = useMemo(
    () => buildGiftCollectionSnapshot(friends, unassignedGiftIdeas),
    [friends, unassignedGiftIdeas]
  );
  const recentGifts = useMemo(
    () => getRecentGiftEntries(friends, unassignedGiftIdeas, 4),
    [friends, unassignedGiftIdeas]
  );
  const recentNotes = useMemo(
    () => getVisibleScratchpadNotes(scratchpadNotes).slice(0, 3),
    [scratchpadNotes]
  );

  const displayName = profile.name.trim() || 'Your personal journal';
  const recentActivity = activityLog.slice(0, 6);

  return (
    <section className="animate-unveil mx-auto w-full max-w-5xl px-4 pb-28 pt-3 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
        >
          <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>My Profile</span>
        </button>
      </div>

      <header className="mb-6">
        <p className="font-hand text-2xl leading-none text-[var(--bd-accent-strong)]">
          your story in dates
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-medium tracking-[0.03em] text-[var(--bd-text-primary)] sm:text-4xl">
          My BUD-DAY
        </h1>
      </header>

      {/* Top Editorial Grid: Personal Birthday Hero + Connections Snapshot */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* A. Personal Birthday Overview */}
        <PaperSurface
          variant="parchment"
          silhouette="primary"
          className="relative flex flex-col justify-between p-6 sm:p-7 lg:col-span-7"
        >
          <WashiTape className="absolute -top-2 left-8 -rotate-[1.5deg]" />

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {profile.photoDataUrl || profile.name.trim() ? (
              <AvatarBadge
                name={profile.name.trim() || 'Me'}
                photoDataUrl={profile.photoDataUrl}
                size="lg"
                className="sm:h-20 sm:w-20"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[12px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] text-[var(--bd-accent-strong)] sm:h-20 sm:w-20">
                <Cake className="h-7 w-7" aria-hidden="true" />
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
                Your Birthday
              </p>
              <h2 className="font-display mt-0.5 truncate text-2xl font-medium text-[var(--bd-text-primary)] sm:text-3xl">
                {displayName}
              </h2>
              {profile.birthday && profileMeta && (
                <p className="mt-1 text-sm text-[var(--bd-text-secondary)]">
                  <span className="font-medium text-[var(--bd-text-primary)]">
                    {profileMeta.formattedDate}
                    {typeof profile.birthday.year === 'number' &&
                    profile.birthday.year > 1890
                      ? `, ${profile.birthday.year}`
                      : ''}
                  </span>
                  {profileMeta.zodiac && (
                    <span>
                      {' '}
                      · {profileMeta.zodiac.symbol} {profileMeta.zodiac.name}
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--bd-border-subtle)] pt-5">
            {profile.birthday && profileMeta ? (
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-display text-3xl font-medium leading-none text-[var(--bd-text-primary)] tabular-nums sm:text-4xl">
                    {profileMeta.isToday
                      ? 'Happy BUD-DAY!'
                      : `${profileMeta.daysRemaining} ${
                          profileMeta.daysRemaining === 1 ? 'day' : 'days'
                        }`}
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)]">
                    {profileMeta.isToday
                      ? 'Today is your special day—celebrate well.'
                      : 'Until your next special day'}
                    {profileMeta.ageTurning !== null && (
                      <span> · Turning {profileMeta.ageTurning}</span>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <span>Edit in My Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[var(--bd-text-secondary)]">
                  Your BUD-DAY deserves a place here too.
                </p>
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="press-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
                >
                  <Cake className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add My Birthday</span>
                </button>
              </div>
            )}
          </div>
        </PaperSurface>

        {/* B. Connections & Upcoming Birthdays Summary */}
        <PaperSurface
          variant="dotgrid"
          className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
                <Users className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
                <span>People Remembered</span>
              </span>
              <span className="font-display text-3xl font-medium leading-none text-[var(--bd-text-primary)] tabular-nums">
                {activeCount}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--bd-border-subtle)] pt-4">
              <div>
                <p className="text-xs text-[var(--bd-text-muted)]">Next 7 days</p>
                <p className="font-display mt-0.5 text-2xl font-medium text-[var(--bd-text-primary)] tabular-nums">
                  {periodCounts.next7}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--bd-text-muted)]">Next 30 days</p>
                <p className="font-display mt-0.5 text-2xl font-medium text-[var(--bd-text-primary)] tabular-nums">
                  {periodCounts.next30}
                </p>
              </div>
            </div>

            {spotlightGroup.length > 0 && (
              <div className="mt-4 border-t border-[var(--bd-border-subtle)] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--bd-text-muted)]">
                  Next birthday
                </p>
                <ul className="mt-2 space-y-1.5">
                  {spotlightGroup.slice(0, 2).map(({ friend, meta }) => (
                    <li key={friend.id}>
                      <button
                        type="button"
                        onClick={() => onOpenFriend(friend.id)}
                        className="press-tactile flex w-full items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 -mx-2 text-left hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
                      >
                        <span className="min-w-0 truncate text-sm font-medium text-[var(--bd-text-primary)]">
                          {friend.name}
                          {meta.isApproximate && (
                            <span className="ml-1.5 text-[11px] font-normal text-[var(--bd-text-muted)]">
                              (approx.)
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 text-xs text-[var(--bd-text-secondary)] tabular-nums">
                          {formatDaysRemainingLabel(
                            meta.daysRemaining,
                            meta.isApproximate
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCalendar}
            className="press-tactile mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Open Birthday Calendar</span>
          </button>
        </PaperSurface>
      </div>

      {/* Middle Row: Achievements Overview + Saved Gifts & Scratchpad */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* C. Achievements Summary */}
        <PaperSurface
          variant="dotgrid"
          className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
                <Sparkles className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
                <span>Achievements</span>
              </span>
              <span className="text-xs font-semibold text-[var(--bd-text-primary)] tabular-nums">
                {badgesEarned} {badgesEarned === 1 ? 'badge' : 'badges'} earned
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between gap-2 text-xs text-[var(--bd-text-secondary)]">
                <span>Next milestone: {nextMilestone} people</span>
                <span className="font-semibold text-[var(--bd-text-primary)] tabular-nums">
                  {activeCount}/{nextMilestone}
                </span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bd-surface-secondary)]"
                role="progressbar"
                aria-valuenow={activeCount}
                aria-valuemin={0}
                aria-valuemax={nextMilestone}
                aria-label="Progress toward next friend milestone"
              >
                <div
                  className="h-full rounded-full bg-[var(--bd-accent-strong)] transition-[width] duration-300"
                  style={{ width: `${milestonePercent}%` }}
                />
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--bd-border-subtle)] pt-4 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--bd-text-muted)]">
                Little Things Remembered
              </p>
              {checklistCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="truncate text-[var(--bd-text-secondary)]">
                    {cat.title}
                  </span>
                  <span className="shrink-0 font-semibold text-[var(--bd-text-primary)] tabular-nums">
                    {cat.count}/{cat.nextTarget}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAchievements}
            className="press-tactile mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[9px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>View All Achievements</span>
          </button>
        </PaperSurface>

        {/* D. Saved Gifts & Global Scratchpad Preview */}
        <PaperSurface
          variant="scrap"
          className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
                <Gift className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
                <span>Saved Gift Ideas ({giftSnapshot.totalGiftCount})</span>
              </span>
              <button
                type="button"
                onClick={onOpenGiftFinder}
                className="text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline whitespace-nowrap cursor-pointer"
              >
                Open Gift Finder
              </button>
            </div>

            {recentGifts.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--bd-text-secondary)]">
                No gift ideas saved yet. Visit Gift Finder whenever inspiration strikes.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--bd-border-subtle)]">
                {recentGifts.map(({ idea, recipientName }) => (
                  <li key={idea.id} className="py-2.5">
                    <p className="text-sm font-medium text-[var(--bd-text-primary)] break-words">
                      {idea.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--bd-text-secondary)] break-words">
                      {recipientName ?? 'Unassigned idea'}
                      {idea.note ? ` · ${idea.note}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {/* Compact Global Scratchpad Preview */}
            <div className="mt-5 border-t border-[var(--bd-border)] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--bd-text-muted)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Global Scratchpad</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenGiftCollection}
                  className="text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Open Collection
                </button>
              </div>
              {recentNotes.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--bd-text-muted)]">
                  Your little thoughts and ideas will appear here.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {recentNotes.map((note) => (
                    <li
                      key={note.id}
                      className="truncate text-xs text-[var(--bd-text-secondary)]"
                    >
                      · {note.content}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </PaperSurface>
      </div>

      {/* E. Lightweight Genuine Recent Activity */}
      <div className="mt-6 border-t border-[var(--bd-border-subtle)] pt-5">
        <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
          Recent activity
        </h2>
        {recentActivity.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--bd-text-muted)]">
            New updates—like adding friends, saving gift ideas, or unlocking badges—will appear here as they happen.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--bd-border-subtle)]">
            {recentActivity.map((event) => (
              <li
                key={event.id}
                className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
              >
                <span className="min-w-0 text-[var(--bd-text-primary)] break-words">
                  {event.label}
                </span>
                <span className="shrink-0 text-xs text-[var(--bd-text-muted)] tabular-nums">
                  {formatActivityTimestamp(event.timestamp, referenceDate)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
