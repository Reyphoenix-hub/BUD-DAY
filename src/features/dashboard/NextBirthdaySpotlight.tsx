import { Feather, ListChecks, UserPlus } from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import { WashiTape } from '@/src/components/ScrapbookDecor';
import { formatDaysRemainingLabel } from '@/src/utils/birthday';
import type { EnrichedFriend } from '@/src/utils/search';

interface NextBirthdaySpotlightProps {
  spotlightGroup: EnrichedFriend[];
  onOpenFriend: (friendId: string) => void;
  onAddFriend: () => void;
  onOpenWishingCorner?: (friendId: string) => void;
  onOpenChecklist?: (friendId: string) => void;
}

export function NextBirthdaySpotlight({
  spotlightGroup,
  onOpenFriend,
  onAddFriend,
  onOpenWishingCorner,
  onOpenChecklist,
}: NextBirthdaySpotlightProps) {
  if (spotlightGroup.length === 0) {
    return (
      <PaperSurface
        variant="parchment"
        silhouette="primary"
        className="relative p-6 sm:p-8"
      >
        <WashiTape className="absolute -top-2 left-7 -rotate-[1.5deg]" />
        <p className="text-xs font-semibold tracking-[0.06em] text-[var(--bd-text-muted)]">
          Next Birthday
        </p>
        <h2 className="font-display mt-2.5 text-2xl font-medium leading-snug text-[var(--bd-text-primary)] text-balance sm:text-3xl">
          No upcoming birthdays yet.
        </h2>
        <button
          type="button"
          onClick={onAddFriend}
          className="press-tactile mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-[var(--bd-btn-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
        >
          <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add your first person</span>
        </button>
      </PaperSurface>
    );
  }

  const first = spotlightGroup[0];
  const isMultiple = spotlightGroup.length > 1;
  const headingLabel = first.meta.isToday
    ? isMultiple
      ? 'Celebrating today'
      : 'Today’s birthday'
    : first.meta.isApproximate
      ? 'Upcoming approximate birthday'
      : isMultiple
        ? 'Sharing the next birthday'
        : 'Next birthday';

  if (isMultiple) {
    return (
      <PaperSurface
        variant="parchment"
        silhouette="primary"
        className="relative p-5 sm:p-7"
      >
        <WashiTape className="absolute -top-2 right-8 rotate-[1.4deg]" />

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-semibold tracking-[0.06em] text-[var(--bd-text-muted)]">
            {headingLabel}
          </p>
          <span className="font-display text-lg font-medium text-[var(--bd-text-primary)] tabular-nums">
            {formatDaysRemainingLabel(
              first.meta.daysRemaining,
              first.meta.isApproximate
            )}
          </span>
        </div>

        <p className="mt-1 text-sm text-[var(--bd-text-secondary)]">
          {first.meta.formattedDate} · {spotlightGroup.length} people
        </p>

        <div className="mt-4 divide-y divide-[var(--bd-border-subtle)] border-t border-[var(--bd-border-subtle)]">
          {spotlightGroup.map(({ friend, meta }) => (
            <button
              key={friend.id}
              type="button"
              onClick={() => onOpenFriend(friend.id)}
              className="press-tactile flex min-h-[68px] w-full items-center gap-3.5 py-3 text-left hover:bg-[var(--bd-surface-selected)]/40 rounded-[8px] px-1.5 -mx-1.5 cursor-pointer"
            >
              <AvatarBadge
                name={friend.name}
                photoDataUrl={friend.photoDataUrl}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display truncate text-xl font-medium text-[var(--bd-text-primary)]">
                  {friend.name}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--bd-text-secondary)] tabular-nums">
                  <span>{meta.formattedDate}</span>
                  {meta.ageTurning !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Turning {meta.ageTurning}</span>
                    </>
                  )}
                  {meta.zodiac && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {meta.zodiac.symbol} {meta.zodiac.name}
                      </span>
                    </>
                  )}
                  {friend.relationship && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{friend.relationship}</span>
                    </>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </PaperSurface>
    );
  }

  const { friend, meta } = first;

  return (
    <div className="relative">
      <WashiTape className="absolute -top-2 left-8 z-10 -rotate-[1.8deg]" />
      <button
        type="button"
        onClick={() => onOpenFriend(friend.id)}
        className="press-tactile paper-parchment paper-silhouette block w-full p-5 text-left hover:border-[var(--bd-border-strong)] cursor-pointer sm:p-7"
        aria-label={`Open ${friend.name}'s profile`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-[0.06em] text-[var(--bd-text-muted)]">
            {headingLabel}
          </span>
          <span className="font-hand text-xl leading-none text-[var(--bd-accent-strong)]">
            {meta.isToday ? 'send a warm note' : 'mark the page'}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-4 sm:gap-5">
          <AvatarBadge
            name={friend.name}
            photoDataUrl={friend.photoDataUrl}
            size="lg"
          />

          <div className="min-w-0 flex-1">
            <h2 className="font-display truncate text-2xl font-medium leading-tight text-[var(--bd-text-primary)] sm:text-3xl">
              {friend.name}
            </h2>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--bd-text-secondary)] tabular-nums">
              <span className="font-medium text-[var(--bd-text-primary)]">
                {meta.formattedDate}
              </span>
              {meta.isApproximate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Approximate</span>
                </>
              )}
              {meta.zodiac && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {meta.zodiac.symbol} {meta.zodiac.name}
                  </span>
                </>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--bd-text-muted)] tabular-nums">
              {friend.relationship && <span>{friend.relationship}</span>}
              {friend.relationship && meta.ageTurning !== null && (
                <span aria-hidden="true">·</span>
              )}
              {meta.ageTurning !== null && (
                <span>Turning {meta.ageTurning}</span>
              )}
            </div>
          </div>

          <div className="hidden shrink-0 flex-col items-end border-l border-[var(--bd-border-subtle)] pl-5 text-right sm:flex">
            <span className="font-display text-3xl font-medium leading-none text-[var(--bd-text-primary)] tabular-nums">
              {meta.isToday
                ? 'Today'
                : meta.isApproximate
                  ? `~${meta.daysRemaining}`
                  : meta.daysRemaining}
            </span>
            {!meta.isToday && (
              <span className="mt-1 text-xs text-[var(--bd-text-muted)]">
                {meta.daysRemaining === 1 ? 'day left' : 'days left'}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--bd-border-subtle)] pt-3 sm:hidden">
          <span className="font-display text-lg font-medium text-[var(--bd-text-primary)] tabular-nums">
            {formatDaysRemainingLabel(meta.daysRemaining, meta.isApproximate)}
          </span>
          <span className="text-xs font-medium text-[var(--bd-text-secondary)]">
            View profile
          </span>
        </div>
      </button>

      {(onOpenWishingCorner || onOpenChecklist) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {onOpenWishingCorner && (
            <button
              type="button"
              onClick={() => onOpenWishingCorner(friend.id)}
              className="press-tactile inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-medium text-[var(--bd-text-secondary)] hover:border-[var(--bd-border-strong)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
            >
              <Feather className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Wishing Corner</span>
            </button>
          )}
          {onOpenChecklist && (
            <button
              type="button"
              onClick={() => onOpenChecklist(friend.id)}
              className="press-tactile inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-medium text-[var(--bd-text-secondary)] hover:border-[var(--bd-border-strong)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
            >
              <ListChecks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Checklist</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
